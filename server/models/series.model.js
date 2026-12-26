const mongoose = require('mongoose');
const { Schema } = require('mongoose');

const seriesSchema = mongoose.Schema({
    slug: {
        type: String,
        required: true,
        unique: true,
    },
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100,
    },
    description: {
        type: String,
        default: '',
        maxlength: 300,
    },
    owner: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: 'users',
    },
    stories: {
        type: [Schema.Types.ObjectId],
        ref: 'blogs',
        default: [],
    },
}, {
    timestamps: {
        createdAt: 'createdAt',
    }
});

module.exports = mongoose.model('series', seriesSchema);
