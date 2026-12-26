const mongoose = require('mongoose');
const {Schema} = require("mongoose");

const bookmarkSchema = mongoose.Schema({
    blogId: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: 'blogs'
    },
    user: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: 'users'
    },
}, {
    timestamps: {
        createdAt: 'savedAt'
    }
});

bookmarkSchema.index({ blogId: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("bookmarks", bookmarkSchema);
