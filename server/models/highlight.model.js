const mongoose = require('mongoose');
const { Schema } = require('mongoose');

const highlightSchema = mongoose.Schema({
    blogId: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: 'blogs',
    },
    user: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: 'users',
    },
    text: {
        type: String,
        required: true,
        maxlength: 1000,
    },
    note: {
        type: String,
        default: '',
        maxlength: 1000,
    },
}, {
    timestamps: {
        createdAt: 'createdAt',
    }
});

module.exports = mongoose.model('highlights', highlightSchema);
