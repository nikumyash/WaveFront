const Highlight = require('../models/highlight.model');
const Blog = require('../models/blog.model');

const getHighlights = async (req, res) => {
    try {
        const { blogSlug } = req.params;
        const blog = await Blog.findOne({ blogId: blogSlug }).select('_id');
        if (!blog) return res.status(404).json({ error: 'Story not found' });
        const highlights = await Highlight.find({ blogId: blog._id, user: req.user._id })
            .sort({ createdAt: -1 });
        return res.status(200).json({ highlights });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: 'Something went wrong' });
    }
};

const createHighlight = async (req, res) => {
    try {
        const { blogSlug } = req.params;
        const text = (req.body?.text || '').trim();
        const note = (req.body?.note || '').trim();
        if (!text) return res.status(400).json({ error: 'Highlight text is required' });
        const blog = await Blog.findOne({ blogId: blogSlug }).select('_id');
        if (!blog) return res.status(404).json({ error: 'Story not found' });

        const highlight = await Highlight.create({
            blogId: blog._id,
            user: req.user._id,
            text: text.slice(0, 1000),
            note: note.slice(0, 1000),
        });
        return res.status(200).json({ highlight });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: 'Something went wrong' });
    }
};

const deleteHighlight = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Highlight.findOneAndDelete({ _id: id, user: req.user._id });
        if (!deleted) return res.status(404).json({ error: 'Highlight not found' });
        return res.status(200).json({ status: 'ok' });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: 'Something went wrong' });
    }
};

module.exports = { getHighlights, createHighlight, deleteHighlight };
