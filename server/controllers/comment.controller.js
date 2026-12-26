const Comment = require("./../models/comment.model");
const Blog = require("./../models/blog.model");
const {nanoid} = require("nanoid");

const formatComment = (c, currentUsername) => ({
    commentId: c.commentId,
    isAuthor: c.isAuthor,
    content: c.content,
    isReplied: c.isReplied,
    parentComment: c.parentComment || null,
    commentedBy: c.commentedBy,
    commentedAt: c.commentedAt,
    blogId: c.blogId,
    isEditable: Boolean(currentUsername && c.commentedBy?.username === currentUsername),
    replies: [],
});

const newComment = async (req,res)=>{
    const {blogId,content,parentCommentId} = req.body;
    try{
        const curUser = req.user;
        if(!content || !content.trim()){
            return res.status(400).json({error:"Comment content is required."});
        }
        const blog = await Blog.findOne({blogId:blogId});
        if(!blog)return res.status(404).json({error:"Blog not found."});
        const isAuthor = blog.author.toString() == curUser._id.toString();
        let newCommentId;
        while(true){
            newCommentId = nanoid(32);
            const dupcomment = await Comment.findOne({commentId:newCommentId});
            if(!dupcomment)break;
        }
        if(parentCommentId){
            const parentComment = await Comment.findOne({commentId:parentCommentId});
            if(!parentComment)return res.status(404).json({error:"No parent comment found."});
            const parentPath = [...parentComment.commentPath, parentCommentId];
            const created = await Comment({
                blogId: blog._id,
                isAuthor,
                content: content.trim(),
                commentId: newCommentId,
                commentPath: parentPath,
                commentedBy: curUser._id,
                parentComment: parentCommentId,
            }).save();
            parentComment.isReplied = true;
            await parentComment.save();
            blog.metadata.totalComments += 1;
            await blog.save();
            return res.status(200).json({
                comment: {
                    commentId: created.commentId,
                    isAuthor: created.isAuthor,
                    content: created.content,
                    isReplied: false,
                    parentComment: parentCommentId,
                    commentedBy: {
                        name: req.user.name,
                        profileImg: req.user.profileImg,
                        username: req.user.username,
                    },
                    commentedAt: created.commentedAt,
                    blogId: created.blogId,
                    isEditable: true,
                    replies: [],
                },
            });
        } else {
            const created = await Comment({
                blogId: blog._id,
                isAuthor,
                content: content.trim(),
                commentId: newCommentId,
                commentedBy: curUser._id,
            }).save();
            await Blog.findOneAndUpdate({_id:blog._id},{"$inc":{'metadata.totalComments':1}});
            return res.status(200).json({
                comment: {
                    commentId: created.commentId,
                    isAuthor: created.isAuthor,
                    content: created.content,
                    isReplied: false,
                    parentComment: null,
                    commentedBy: {
                        name: req.user.name,
                        profileImg: req.user.profileImg,
                        username: req.user.username,
                    },
                    commentedAt: created.commentedAt,
                    blogId: created.blogId,
                    isEditable: true,
                    replies: [],
                },
            });
        }
    }catch(e){
        console.log(e);
        return res.status(500).json({error:"Something went wrong"});
    }
};

const getComments = async(req,res)=>{
    const {blogId,parentCommentId} = req.query;
    const currentUsername = req?.user?.username;
    try{
        const curBlog = await Blog.findOne({blogId:blogId});
        if(!curBlog)return res.status(400).json({error:"Blog does not exist"});

        if(parentCommentId){
            const parentComment = await Comment.findOne({commentId:parentCommentId})
                .populate("commentedBy","name username profileImg -_id");
            if(!parentComment) return res.status(404).json({error:"Comment not found"});
            const children = await Comment.find({blogId:curBlog._id,parentComment:parentCommentId})
                .populate("commentedBy","name username profileImg -_id")
                .sort({"commentedAt":1});
            return res.status(200).json({
                parentComment: formatComment(parentComment, currentUsername),
                comments: children.map(c => formatComment(c, currentUsername)),
            });
        }

        // Return full nested thread tree for Reddit-style display
        const allDocs = await Comment.find({blogId:curBlog._id})
            .populate("commentedBy","name username profileImg -_id")
            .sort({"commentedAt":1});

        const byId = new Map();
        const roots = [];

        for (const doc of allDocs) {
            const formatted = formatComment(doc, currentUsername);
            byId.set(formatted.commentId, formatted);
        }

        for (const doc of allDocs) {
            const node = byId.get(doc.commentId);
            if (node.parentComment && byId.has(node.parentComment)) {
                byId.get(node.parentComment).replies.push(node);
            } else {
                roots.push(node);
            }
        }

        // Newest top-level comments first; replies remain chronological
        roots.sort((a, b) => new Date(b.commentedAt) - new Date(a.commentedAt));

        return res.status(200).json({
            comments: roots,
            totalCount: allDocs.length,
        });
    }catch(e){
        console.log(e);
        return res.status(500).json({error:"Something went wrong"});
    }
};

const deleteComments = async(req,res)=>{
    const {commentId} = req.query;
    try{
        const curUser = req.user;
        const curComment = await Comment.findOne({commentId:commentId,commentedBy:curUser._id});
        if(!curComment)return res.status(400).json({error:"No such comment found"});
        const curBlogId = curComment.blogId;
        await Comment.deleteOne({commentId:commentId});
        const deletedDocument = await Comment.deleteMany({commentPath:{"$in":commentId}});
        const count = (deletedDocument.deletedCount || 0) + 1;
        await Blog.findOneAndUpdate({_id:curBlogId},{"$inc":{'metadata.totalComments':-count}});
        return res.status(200).json({status:"Ok", deletedCount: count});
    }catch(e){
        console.log(e);
        return res.status(500).json({error:"Something went wrong"});
    }
};

module.exports = {newComment,getComments,deleteComments};
