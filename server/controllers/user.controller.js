const User = require("./../models/user.model");
const { validationResult } = require("express-validator");
const jwt = require("jsonwebtoken");
const {generateAccessToken,generateRefreshToken} = require("./../util/generateJWT");
const {nanoid} = require("nanoid");
const Follow = require("./../models/follow.model");
const Blog = require("./../models/blog.model");
const Series = require("./../models/series.model");

const getUser = async (req,res)=>{
    const {user} = req.params;
    try{
        const _user = await User.findOne({username:user}).populate("followedTopics","name -_id");
        if(!_user) return res.status(404).json({error:"User not found"});

        const [blogs, totalFollowing, publications] = await Promise.all([
            Blog.find({ author: _user._id, status: { $ne: "draft" } }).select("metadata topics -_id"),
            Follow.countDocuments({ follower: _user._id }),
            Series.find({ owner: _user._id })
                .sort({ createdAt: -1 })
                .select("slug title description stories -_id"),
        ]);

        let totalViews = 0;
        let totalLikes = 0;
        const topicSet = new Set();
        for (const b of blogs) {
            totalViews += b.metadata?.totalViews || 0;
            totalLikes += b.metadata?.totalLikes || 0;
            (b.topics || []).forEach((t) => topicSet.add(t));
        }

        const payload = {
            email: _user.email,
            name: _user.name,
            joinedAt: _user.joinedAt,
            totalFollowers: _user.totalFollowers,
            totalFollowing,
            totalStories: blogs.length,
            totalViews,
            totalLikes,
            profileImg: _user.profileImg,
            bio: _user.bio,
            username: _user.username,
            topics: Array.from(topicSet),
            followedTopics: (_user.followedTopics || []).map((t) => t.name),
            publications: publications.map((p) => ({
                slug: p.slug,
                title: p.title,
                description: p.description,
                partsCount: p.stories?.length || 0,
            })),
        };

        if(req?.user?.username==_user.username){
            return res.status(200).json({ user: payload, isSelf: true });
        }
        if(req?.user!=null){
            const isFollowed = await Follow.findOne({follower:req.user._id,following:_user._id});
            return res.status(200).json({ user: payload, isFollowed: Boolean(isFollowed) });
        }
        return res.status(200).json({ user: payload });
    }catch(e){
        console.log(e);
        return res.status(500).json({error:"Something went wrong"});
    }
}

const generateUserEmailToken = async (req,res)=>{
    const errors = validationResult(req);
    if (!errors.isEmpty()) {     
        return res.status(400).json({ error: errors.array().map(x=>x.msg) });   
    }
    const {email} = req.body;
    const user = req.user;
    try{
        const existing = await User.findOne({email:email});
        if(existing && existing._id.toString() !== user._id.toString()){
            return res.status(400).json({errors:"Mail is already associated with another account."});
        }
        const newHash = nanoid(32);
        const updatedUser = await User.findOneAndUpdate(
            {_id:user._id},
            {email:email,hash:newHash},
            {new:true}
        ).populate("followedTopics","name -_id");
        if(!updatedUser)return res.status(400).json({error:"Something went wrong"});
        const accessToken = generateAccessToken({email:updatedUser.email});
        generateRefreshToken({email:updatedUser.email},res);
        return res.status(200).json({
            accessToken,
            email: updatedUser.email,
            username: updatedUser.username,
            bio: updatedUser.bio,
            name: updatedUser.name,
            profilePic: updatedUser.profileImg,
            followedTopics: updatedUser.followedTopics,
        });
    }catch(e){
        console.log(e);
        return res.status(500).json({error:"Something went wrong"});
    }
}

const checkMailToken = async (req,res)=>{
    const {token} = req.query;
    if(!token){
        return res.send(403).json({errors:"No Token Provided"});
    }
    const decodedToken = jwt.decode(token);
    const user = await User.findOne({email:decodedToken.oldEmail});
    const check = await User.findOne({email:decodedToken.newEmail});
    if(check)return res.status(400).json({errors:"Mail is already associated with another account."});
    if(!user)return res.status(403).json({errors:"User not found"});
    try{
        jwt.verify(token,user.hash,async (err,decodedUser)=>{
            if(err)return res.status(403).json({errors:"Invalid token"});
            else if(decodedUser){
                const newUser = await User.findOneAndUpdate({_id:user._id},{email:decodedUser.newEmail});
                if(!newUser)return res.status(400).json({error:"Something went wrong"});
                const accessToken = generateAccessToken({email:decodedToken.newEmail});
                generateRefreshToken({email:decodedToken.newEmail},res);
                const email = newEmail;
                const name = newUser.name;
                const username = newUser.username;
                const profilePic = newUser.profileImg
                const followedTopics = newUser.followedTopics
                const bio = newUser.bio;
                res.status(200).json({
                    accessToken,
                    email,
                    username,
                    bio,
                    name,
                    profilePic,
                    followedTopics,
                });
                const newHash = nanoid(32);
                newUser.hash = newHash;
                await newUser.save();
            }
        });
        
    }catch(e){
        console.log(e);
        return res.status(500).json({error:"Something went wrong"});
    } 
}
 
const changeUserProfileInfo = async(req,res)=>{
    const errors = validationResult(req);
    if (!errors.isEmpty()) {     
        return res.status(400).json({ error: errors.array().map(x=>x.msg) });   
    }
    const {photo,name,bio} = req.body;
    const user = req.user;
    try{
        const curUser = await User.updateOne({_id:user._id},{name:name,bio:bio,profileImg:photo});
        if(!curUser)return res.status(400).json({error:"Something went wrong"});
        return res.status(200).json({name:name,bio:bio,profileImg:photo});
    }catch(e){
        console.log(e);
        return res.status(500).json({error:"Something went wrong"});
    }
}

const changeUserName = async(req,res)=>{
    const errors = validationResult(req);
    if (!errors.isEmpty()) {     
        return res.status(400).json({ error: errors.array().map(x=>x.msg) });   
    }
    const {username} = req.body;
    const user = req.user;
    let tempUsername = username;
    try{
           while(true){
            let tempUser = await User.findOne({username:tempUsername});
            if(!tempUser){
                await User.updateOne({_id:user._id},{username:tempUsername});
                return res.status(200).json({username:tempUsername});
            } 
            else tempUsername = username+"-"+nanoid(8);
           }
    }catch(e){
        console.log(e);
        return res.status(500).json({error:"Something went wrong"});
    }
}

const searchUser = async(req,res)=>{
    const {q,limit,offset} = req.query;
    try{
        const term = decodeURIComponent(q || "").trim();
        if(!term) return res.status(200).json({users:[]});
        const regex = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        const users = await User.find({
            $or: [
                { name: regex },
                { username: regex },
                { bio: regex }
            ]
        })
            .select("name username bio profileImg -_id")
            .skip(parseInt(offset, 10) || 0)
            .limit(parseInt(limit, 10) || 8);
        return res.status(200).json({users});
    }catch(e){
        console.log(e);
        return res.status(500).json({error:"Something went wrong"});
    }
}

const followUser = async(req,res)=>{
    const {slug} = req.params;
    try{
        const curUser = req.user;
        const userToFollow = await User.findOne({username:slug});
        if(!userToFollow)return res.status(400).json({error:"User not found"});
        const checkFollow = await Follow.findOne({follower:curUser._id,following:userToFollow._id});
        if(checkFollow)return res.status(400).json({error:"Already followed"});
        const newFollow = Follow({follower:curUser._id,following:userToFollow._id});
        await newFollow.save();
        res.status(200).json({status:"OK"});
        userToFollow.totalFollowers+=1;
        await userToFollow.save();
    }catch(e){
        console.log(e);
        return res.status(500).json({error:"Something went wrong"});
    }
}
const unFollowUser = async(req,res)=>{
    const {slug} = req.params;
    try{
        const curUser = req.user;
        const userToFollow = await User.findOne({username:slug});
        if(!userToFollow)return res.status(400).json({error:"User not found"});
        const checkFollow = await Follow.findOne({follower:curUser._id,following:userToFollow._id});
        if(!checkFollow)return res.status(400).json({error:"Not followed"});
        await Follow.deleteOne({_id:checkFollow._id});
        res.status(200).json({status:"OK"});
        userToFollow.totalFollowers-=1;
        await userToFollow.save();
    }catch(e){
        console.log(e);
        return res.status(500).json({error:"Something went wrong"});
    }
}
const getWhoToFollow = async (req, res) => {
    const limit = parseInt(req.query.limit, 10) || 3;
    try {
        let excludedIds = [];
        if (req.user) {
            const follows = await Follow.find({ follower: req.user._id }).select("following -_id");
            excludedIds = [req.user._id, ...follows.map((f) => f.following)];
        }
        const users = await User.find({ _id: { $nin: excludedIds } })
            .select("name username bio profileImg totalFollowers -_id")
            .sort({ totalFollowers: -1 })
            .limit(limit);
        return res.status(200).json({ users });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: "Something went wrong" });
    }
};

module.exports = {getUser,getWhoToFollow,changeUserName,searchUser,followUser,unFollowUser,changeUserProfileInfo,checkMailToken,generateUserEmailToken};