const ReadingList = require('../models/readingList.model');
const Blog = require('../models/blog.model');

const getMyLists = async (req, res) => {
    try {
        const lists = await ReadingList.find({ owner: req.user._id })
            .sort({ createdAt: -1 })
            .populate({
                path: 'blogs',
                select: 'blogId title publishedAt previewImg subtitle topics metadata -_id',
                populate: {
                    path: 'author',
                    select: 'name username profileImg -_id',
                },
            });
        return res.status(200).json({ lists });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: 'Something went wrong' });
    }
};

const createList = async (req, res) => {
    try {
        const name = (req.body?.name || '').trim();
        const description = (req.body?.description || '').trim();
        if (!name) return res.status(400).json({ error: 'List name is required' });
        const list = await ReadingList.create({
            name,
            description,
            owner: req.user._id,
            blogs: [],
        });
        return res.status(200).json({ list });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: 'Something went wrong' });
    }
};

const deleteList = async (req, res) => {
    try {
        const { listId } = req.params;
        const deleted = await ReadingList.findOneAndDelete({ _id: listId, owner: req.user._id });
        if (!deleted) return res.status(404).json({ error: 'List not found' });
        return res.status(200).json({ status: 'ok' });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: 'Something went wrong' });
    }
};

const toggleStoryInList = async (req, res) => {
    try {
        const { listId } = req.params;
        const { blogId } = req.body;
        const list = await ReadingList.findOne({ _id: listId, owner: req.user._id });
        if (!list) return res.status(404).json({ error: 'List not found' });
        const blog = await Blog.findOne({ blogId });
        if (!blog) return res.status(404).json({ error: 'Story not found' });

        const exists = list.blogs.some((id) => id.toString() === blog._id.toString());
        if (exists) {
            list.blogs = list.blogs.filter((id) => id.toString() !== blog._id.toString());
        } else {
            list.blogs.push(blog._id);
        }
        await list.save();
        return res.status(200).json({ added: !exists, count: list.blogs.length });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: 'Something went wrong' });
    }
};

module.exports = { getMyLists, createList, deleteList, toggleStoryInList };
