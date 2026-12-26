const mongoose = require('mongoose');
const { Schema } = require('mongoose');

const readingListSchema = mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 80,
    },
    description: {
        type: String,
        default: '',
        maxlength: 200,
    },
    owner: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: 'users',
    },
    blogs: {
        type: [Schema.Types.ObjectId],
        ref: 'blogs',
        default: [],
    },
}, {
    timestamps: {
        createdAt: 'createdAt',
    }
});

module.exports = mongoose.model('readinglists', readingListSchema);
