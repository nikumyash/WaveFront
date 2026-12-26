const {validationResult} = require("express-validator");
const Blog = require("../models/blog.model");
const { nanoid } = require("nanoid");
const Topic = require("../models/topic.model");
const User = require("../models/user.model");
const Like = require("../models/like.model");
const View = require("../models/view.model");
const Bookmark = require("../models/bookmark.model");
const Follow = require("../models/follow.model");

const escapeRegex = (str = "") => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const PUBLIC_FILTER = { status: { $ne: "draft" } };

const attachBookmarkFlags = async (blogs, userId) => {
    if (!userId || !blogs.length) {
        return blogs.map((b) => ({ ...(b.toObject ? b.toObject() : b), isBookmarked: false }));
    }
    const blogDocs = await Blog.find({ blogId: { $in: blogs.map((b) => b.blogId) } }).select("_id blogId");
    const idToSlug = new Map(blogDocs.map((d) => [d._id.toString(), d.blogId]));
    const bookmarks = await Bookmark.find({ user: userId, blogId: { $in: blogDocs.map((d) => d._id) } }).select("blogId -_id");
    const savedSlugs = new Set(bookmarks.map((bm) => idToSlug.get(bm.blogId.toString())));
    return blogs.map((b) => ({
        ...(b.toObject ? b.toObject() : b),
        isBookmarked: savedSlugs.has(b.blogId),
    }));
};

const createBlog = async (req,res)=>{
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ error: errors.array().map(x=>x.msg) });
    }
    const {title,subtitle,content,previewImage,topics = [],status = "published"} = req.body;
    const normalizedStatus = status === "draft" ? "draft" : "published";
    try{
        const userid = req?.user?._id.toString();
        let blogUrl = nanoid(32);
        while(true){
            let checkBlog = await Blog.findOne({blogId:blogUrl});
            if(!checkBlog)break;
            else blogUrl = nanoid(32);
        }
        const blog = Blog({
            title,
            subtitle: subtitle || "",
            content,
            author: userid,
            topics,
            previewImg: previewImage,
            blogId: blogUrl,
            status: normalizedStatus,
        });
        await blog.save();
        res.status(200).json({
            url: blogUrl,
            status: normalizedStatus,
        });
    }catch(e){
        console.log(e);
        return res.status(500).json({error:"Something went wrong"});
    }
    if(normalizedStatus === "published" && Array.isArray(topics)){
        try{
            await Promise.all(topics.map(async (topic)=>{
                const curTopic = await Topic.findOne({name:topic});
                if(curTopic){
                    curTopic.totalBlogs += 1;
                    await curTopic.save();
                } else {
                    await Topic({name:topic,totalBlogs:1}).save();
                }
            }));
        }catch(e){
            console.log(e);
        }
    }
};

const searchBlogs = async (req,res)=>{
    const {q,topic,sort,offset,limit} = req.query;
    const skipNum = parseInt(offset, 10) || 0;
    const limitNum = parseInt(limit, 10) || 8;
    try{
        if(topic){
            const blogs = await Blog.find({ ...PUBLIC_FILTER, topics: {"$in": topic} })
                .populate("author","name username profileImg -_id")
                .sort({"metadata.totalViews": sort || -1, "publishedAt": sort || -1})
                .select("blogId title publishedAt previewImg subtitle topics metadata -_id")
                .skip(skipNum)
                .limit(limitNum);
            return res.status(200).json({blogs: await attachBookmarkFlags(blogs, req?.user?._id)});
        }
        else if(q){
            const term = decodeURIComponent(q).trim();
            if(!term) return res.status(200).json({blogs:[]});
            const regex = new RegExp(escapeRegex(term), "i");
            const blogs = await Blog.find({
                ...PUBLIC_FILTER,
                $or: [
                    { title: regex },
                    { subtitle: regex },
                    { topics: regex }
                ]
            })
                .populate("author","name username profileImg -_id")
                .select("blogId title publishedAt previewImg subtitle topics metadata -_id")
                .sort({"metadata.totalViews":-1,"publishedAt":-1})
                .skip(skipNum)
                .limit(limitNum);
            return res.status(200).json({blogs: await attachBookmarkFlags(blogs, req?.user?._id)});
        }
        else{
            if(req.user){
                const followedTopicDocs = await Topic.find({ _id: { $in: req.user.followedTopics || [] } }).select("name -_id");
                const followedSet = new Set(followedTopicDocs.map(t => t.name));

                const recentViews = await View.find({ user: req.user._id })
                    .sort({ viewedAt: -1 })
                    .limit(50)
                    .populate("blogId", "topics -_id");

                const topicReadScore = {};
                for (const v of recentViews) {
                    const tList = v?.blogId?.topics || [];
                    for (const t of tList) {
                        topicReadScore[t] = (topicReadScore[t] || 0) + 1;
                    }
                }

                const allBlogs = await Blog.find(PUBLIC_FILTER)
                    .populate("author","name username profileImg -_id")
                    .select("blogId title publishedAt previewImg subtitle topics metadata -_id");

                const scored = allBlogs.map((b) => {
                    let score = 0;
                    for (const t of (b.topics || [])) {
                        if (topicReadScore[t]) score += topicReadScore[t] * 10000;
                        if (followedSet.has(t)) score += 5000;
                    }
                    score += (b.metadata?.totalViews || 0);
                    return { blog: b, score };
                });

                scored.sort((a, b) => b.score - a.score || new Date(b.blog.publishedAt) - new Date(a.blog.publishedAt));
                const paged = scored.slice(skipNum, skipNum + limitNum).map(x => x.blog);
                return res.status(200).json({blogs: await attachBookmarkFlags(paged, req?.user?._id)});
            }

            const blogs = await Blog.find(PUBLIC_FILTER)
                .populate("author","name username profileImg -_id")
                .sort({"metadata.totalViews":-1,"publishedAt":-1})
                .select("blogId title publishedAt previewImg subtitle topics metadata -_id")
                .skip(skipNum)
                .limit(limitNum);
            return res.status(200).json({blogs: await attachBookmarkFlags(blogs, null)});
        }
    }catch(e){
        console.log(e);
        return res.status(500).json({error:"Something went wrong"});
    }
};

const getFollowingFeed = async (req, res) => {
    const { offset, limit } = req.query;
    const skipNum = parseInt(offset, 10) || 0;
    const limitNum = parseInt(limit, 10) || 8;
    try {
        const follows = await Follow.find({ follower: req.user._id }).select("following -_id");
        const followingIds = follows.map((f) => f.following);
        if (!followingIds.length) {
            return res.status(200).json({ blogs: [] });
        }
        const blogs = await Blog.find({ ...PUBLIC_FILTER, author: { $in: followingIds } })
            .populate("author", "name username profileImg -_id")
            .sort({ publishedAt: -1 })
            .select("blogId title publishedAt previewImg subtitle topics metadata -_id")
            .skip(skipNum)
            .limit(limitNum);
        return res.status(200).json({ blogs: await attachBookmarkFlags(blogs, req.user._id) });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: "Something went wrong" });
    }
};

const getMyStories = async (req, res) => {
    const { status = "published", offset, limit } = req.query;
    const skipNum = parseInt(offset, 10) || 0;
    const limitNum = parseInt(limit, 10) || 20;
    try {
        const filter = status === "draft"
            ? { author: req.user._id, status: "draft" }
            : { author: req.user._id, status: { $ne: "draft" } };
        const blogs = await Blog.find(filter)
            .populate("author", "name username profileImg -_id")
            .select("blogId title publishedAt previewImg subtitle topics metadata status -_id")
            .sort({ publishedAt: -1 })
            .skip(skipNum)
            .limit(limitNum);
        return res.status(200).json({ blogs });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: "Something went wrong" });
    }
};

const getAuthorStats = async (req, res) => {
    try {
        const stories = await Blog.find({ author: req.user._id })
            .select("blogId title publishedAt metadata status topics -_id")
            .sort({ "metadata.totalViews": -1, publishedAt: -1 });

        let totalViews = 0;
        let totalLikes = 0;
        let totalComments = 0;
        let totalPublished = 0;
        let totalDrafts = 0;

        for (const s of stories) {
            if (s.status === "draft") {
                totalDrafts += 1;
            } else {
                totalPublished += 1;
            }
            totalViews += s.metadata?.totalViews || 0;
            totalLikes += s.metadata?.totalLikes || 0;
            totalComments += s.metadata?.totalComments || 0;
        }

        return res.status(200).json({
            summary: {
                totalViews,
                totalLikes,
                totalComments,
                totalPublished,
                totalDrafts,
                totalFollowers: req.user.totalFollowers || 0,
            },
            stories,
        });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: "Something went wrong" });
    }
};

const searchBlogsbyUser = async(req,res)=>{
    try{
        const {user} = req.params;
        const {offset,limit} = req.query;
        const author = await User.findOne({username:user});
        if(author){
            const blogs = await Blog.find({ ...PUBLIC_FILTER, author: author._id })
                .populate("author","name username profileImg -_id")
                .select("blogId title publishedAt previewImg subtitle topics metadata -_id")
                .sort({"metadata.totalViews":-1,"publishedAt":-1})
                .skip(parseInt(offset, 10) || 0)
                .limit(parseInt(limit, 10) || 8);
            return res.status(200).json({blogs});
        }else{
            return res.status(400).json({error:"User not found"});
        }
    }catch(e){
        console.log(e);
        return res.status(500).json({error:"Something went wrong"});
    }
};

const getBlog = async(req,res)=>{
    const {slug} = req.params;
    try{
        const blog = await Blog.findOne({blogId:slug})
            .populate("author","name profileImg username -_id")
            .select("blogId title subtitle previewImg content topics status metadata.totalLikes metadata.totalComments metadata.totalViews publishedAt");
        if(!blog) return res.status(404).json({error:"Blog not found"});

        const isEditable = blog?.author?.username == req?.user?.username;
        if(blog.status === "draft" && !isEditable){
            return res.status(403).json({error:"This story is a draft"});
        }

        const likeDoc = req?.user ? await Like.findOne({blogId:blog._id,likedBy:req.user._id}) : null;
        const bookmarkDoc = req?.user ? await Bookmark.findOne({blogId:blog._id,user:req.user._id}) : null;

        return res.status(200).json({
            blog:{
                blogId:blog.blogId,
                title:blog.title,
                subtitle:blog.subtitle,
                content:blog.content,
                previewImg:blog.previewImg,
                topics:blog.topics,
                status:blog.status || "published",
                author:blog.author,
                metadata:{
                    totalLikes:blog.metadata.totalLikes,
                    totalComments:blog.metadata.totalComments,
                    totalViews:blog.metadata.totalViews
                },
                publishedAt:blog.publishedAt
            },
            isEditable,
            isLiked: Boolean(likeDoc),
            userClaps: likeDoc ? (likeDoc.count || 1) : 0,
            isBookmarked: Boolean(bookmarkDoc),
        });
    }catch(e){
        console.log(e);
        return res.status(500).json({error:"Something went wrong"});
    }
};

const editBlog = async(req,res)=>{
    const errors = validationResult(req);
    const {blogSlug} = req.params;
    if (!errors.isEmpty()) {
        return res.status(400).json({ error: errors.array().map(x=>x.msg) });
    }
    const {title,subtitle,content,previewImage,topics = [],status} = req.body;
    try{
        const userid = req?.user?._id.toString();
        const _blog = await Blog.findOne({blogId:blogSlug,author:userid});
        if(!_blog) return res.status(400).json({error:"Cannot find Blog"});
        const prevStatus = _blog.status || "published";
        const nextStatus = status ? (status === "draft" ? "draft" : "published") : prevStatus;

        const blog = await Blog.findOneAndUpdate(
            {blogId:blogSlug},
            {title, subtitle: subtitle || "", content, topics, previewImg: previewImage, status: nextStatus}
        );
        res.status(200).json({
            url: blogSlug,
            status: nextStatus,
        });

        if (prevStatus === "published" && Array.isArray(blog.topics)) {
            await Promise.all(blog.topics.map(async (topic)=>{
                const curTopic = await Topic.findOne({name:topic});
                if(curTopic && curTopic.totalBlogs > 0){
                    curTopic.totalBlogs -= 1;
                    await curTopic.save();
                }
            }));
        }
        if (nextStatus === "published" && Array.isArray(topics)) {
            await Promise.all(topics.map(async (topic)=>{
                const curTopic = await Topic.findOne({name:topic});
                if(curTopic){
                    curTopic.totalBlogs += 1;
                    await curTopic.save();
                } else {
                    await Topic({name:topic,totalBlogs:1}).save();
                }
            }));
        }
    }catch(e){
        console.log(e);
        return res.status(500).json({error:"Something went wrong"});
    }
};

const getSuggestedBlog = async(req,res)=>{
    const {slug} = req.params;
    try{
        const curBlog = await Blog.findOne({blogId:slug}).populate("author","username profileImg name bio");
        if(!curBlog) return res.status(400).json({error:"Blog does not exists"});
        const author = curBlog.author;
        const sugBlogs = await Blog.find({ ...PUBLIC_FILTER, author:author._id, blogId:{"$ne":slug} })
            .sort({"publishedAt":-1}).limit(4)
            .select("blogId title subtitle previewImg metadata.totalLikes metadata.totalComments metadata.totalViews publishedAt -_id");
        return res.status(200).json({blogs:sugBlogs,author:{username:author.username,name:author.name,profileImg:author.profileImg,bio:author.bio}});
    }catch(e){
        console.log(e);
        return res.status(500).json({error:"Something went wrong"});
    }
};

const clapBlog = async (req, res) => {
    const { blog } = req.params;
    const increment = Math.max(1, Math.min(10, parseInt(req.body?.count, 10) || 1));
    try {
        const user = req.user;
        const curBlog = await Blog.findOne({ blogId: blog });
        if (!curBlog) return res.status(404).json({ error: "No such Blog Found" });

        let like = await Like.findOne({ blogId: curBlog._id, likedBy: user._id });
        if (!like) {
            like = await Like.create({ blogId: curBlog._id, likedBy: user._id, count: increment });
            curBlog.metadata.totalLikes += increment;
            await curBlog.save();
            return res.status(200).json({ totalLikes: curBlog.metadata.totalLikes, userClaps: like.count });
        }

        const currentCount = like.count || 1;
        const added = Math.min(increment, 50 - currentCount);
        if (added > 0) {
            like.count = currentCount + added;
            await like.save();
            curBlog.metadata.totalLikes += added;
            await curBlog.save();
        }
        return res.status(200).json({ totalLikes: curBlog.metadata.totalLikes, userClaps: like.count });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: "Something went wrong" });
    }
};

const likeBlog = async(req,res)=>{
    const {blog} = req.params;
    try{
        const user = req.user;
        const curBlog = await Blog.findOne({blogId:blog});
        if(!curBlog)return res.status(400).json({error:"No such Blog Found"});
        const isLiked = await Like.findOne({blogId:curBlog._id,likedBy:user._id});
        if(isLiked)return res.status(400).json({error:"Blog is already Liked."});
        await Like({blogId:curBlog._id,likedBy:user._id,count:1}).save();
        curBlog.metadata.totalLikes += 1;
        await curBlog.save();
        return res.status(200).json({status:"OK", totalLikes: curBlog.metadata.totalLikes, userClaps: 1});
    }
    catch(e){
        console.log(e);
        return res.status(500).json({error:"Something went wrong"});
    }
};

const unlikeBlog = async(req,res)=>{
    const {blog} = req.params;
    try{
        const user = req.user;
        const curBlog = await Blog.findOne({blogId:blog});
        if(!curBlog)return res.status(400).json({error:"No such Blog Found"});
        const existing = await Like.findOne({blogId:curBlog._id,likedBy:user._id});
        if(!existing)return res.status(400).json({error:"Blog is not Liked."});
        const removeCount = existing.count || 1;
        await Like.deleteOne({_id:existing._id});
        curBlog.metadata.totalLikes = Math.max(0, curBlog.metadata.totalLikes - removeCount);
        await curBlog.save();
        return res.status(200).json({status:"OK", totalLikes: curBlog.metadata.totalLikes, userClaps: 0});
    }
    catch(e){
        console.log(e);
        return res.status(500).json({error:"Something went wrong"});
    }
};

const toggleBookmark = async (req, res) => {
    const { blog } = req.params;
    try {
        const curBlog = await Blog.findOne({ blogId: blog });
        if (!curBlog) return res.status(404).json({ error: "No such Blog Found" });
        const existing = await Bookmark.findOne({ blogId: curBlog._id, user: req.user._id });
        if (existing) {
            await Bookmark.deleteOne({ _id: existing._id });
            return res.status(200).json({ isBookmarked: false });
        }
        await Bookmark.create({ blogId: curBlog._id, user: req.user._id });
        return res.status(200).json({ isBookmarked: true });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: "Something went wrong" });
    }
};

const getBookmarkedBlogs = async (req, res) => {
    try {
        const items = await Bookmark.find({ user: req.user._id })
            .sort({ savedAt: -1 })
            .populate({
                path: "blogId",
                select: "blogId title publishedAt previewImg subtitle topics metadata -_id",
                populate: {
                    path: "author",
                    select: "name username profileImg -_id",
                },
            });
        const blogs = items
            .filter((item) => item.blogId)
            .map((item) => ({ ...item.blogId.toObject(), isBookmarked: true, savedAt: item.savedAt }));
        return res.status(200).json({ blogs });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: "Something went wrong" });
    }
};

const deleteBlog = async(req,res)=>{
    const {slug} = req.params;
    try{
        const curBlog = await Blog.findOne({blogId:slug}).populate("author");
        if(!curBlog)return res.status(400).json({error:"No blog found"});
        if(curBlog.author._id.toString()!=req.user._id.toString())return res.status(400).json({error:"Cannot delete other's blog."});
        await Blog.deleteOne({blogId:slug});
        res.status(200).json({status:"ok"});
        if (curBlog.status !== "draft") {
            await Promise.all(curBlog.topics.map(async (topic)=>{
                const curTopic = await Topic.findOne({name:topic});
                if(curTopic && curTopic.totalBlogs > 0){
                    curTopic.totalBlogs -= 1;
                    await curTopic.save();
                }
            }));
        }
        await Like.deleteMany({blogId:curBlog._id});
        await View.deleteMany({blogId:curBlog._id});
        await Bookmark.deleteMany({blogId:curBlog._id});
    }catch(e){
        console.log(e);
        return res.status(500).json({error:"Something went wrong"});
    }
};

const getPopularBlog = async(req,res)=>{
    const {offset,limit} = req.query;
    try{
        const blogs = await Blog.find(PUBLIC_FILTER)
            .populate("author","name username profileImg -_id")
            .select("blogId title publishedAt previewImg subtitle topics metadata -_id")
            .sort({"metadata.totalViews":-1,"publishedAt": -1})
            .skip(parseInt(offset, 10) || 0)
            .limit(parseInt(limit, 10) || 8);
        return res.status(200).json({blogs});
    }catch(e){
        console.log(e);
        return res.status(500).json({error:"Something went wrong"});
    }
};

const recentlyViewed = async(req,res)=>{
    try{
        const items = await View.find({user:req.user._id})
            .sort({"viewedAt":-1}).limit(4).populate({
                path : 'blogId',
                select:'-_id title publishedAt blogId',
                populate : {
                    path : 'author',
                    select:'name username profileImg -_id',
                }
            }).select('blogId -_id');
        const result = items.map((blog)=>blog.blogId).filter(Boolean);
        return res.status(200).json({blogs:result});
    }catch(e){
        console.log(e);
        return res.status(500).json({error:"Something went wrong"});
    }
};

module.exports = {
    createBlog,
    searchBlogs,
    getFollowingFeed,
    getMyStories,
    getAuthorStats,
    deleteBlog,
    searchBlogsbyUser,
    editBlog,
    recentlyViewed,
    getBlog,
    likeBlog,
    unlikeBlog,
    clapBlog,
    toggleBookmark,
    getBookmarkedBlogs,
    getPopularBlog,
    getSuggestedBlog,
};
