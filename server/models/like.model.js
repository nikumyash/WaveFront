const mongoose = require('mongoose');
const {Schema} = require("mongoose");

const likeSchema = mongoose.Schema({
    blogId: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: 'blogs'
    },
    likedBy: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: 'users',
    },
    count: {
        type: Number,
        default: 1,
        min: 1,
        max: 50,
    },
},
{
    timestamps: {
        createdAt: 'likedAt'
    }
})

module.exports= mongoose.model("likes", likeSchema)