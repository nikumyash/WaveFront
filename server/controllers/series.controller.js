const Series = require('../models/series.model');
const Blog = require('../models/blog.model');
const { nanoid } = require('nanoid');

const slugify = (text) =>
    text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || nanoid(8);

const getAllSeries = async (req, res) => {
    try {
        const filter = req.query.mine === 'true' && req.user ? { owner: req.user._id } : {};
        const items = await Series.find(filter)
            .sort({ createdAt: -1 })
            .populate('owner', 'name username profileImg -_id')
            .populate({
                path: 'stories',
                select: 'blogId title subtitle previewImg publishedAt metadata -_id',
            });
        return res.status(200).json({ series: items });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: 'Something went wrong' });
    }
};

const getSeriesBySlug = async (req, res) => {
    try {
        const { slug } = req.params;
        const item = await Series.findOne({ slug })
            .populate('owner', 'name username profileImg bio -_id')
            .populate({
                path: 'stories',
                select: 'blogId title subtitle previewImg publishedAt topics metadata -_id',
                populate: {
                    path: 'author',
                    select: 'name username profileImg -_id',
                },
            });
        if (!item) return res.status(404).json({ error: 'Series not found' });
        return res.status(200).json({
            series: item,
            isOwner: req.user?.username === item.owner?.username,
        });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: 'Something went wrong' });
    }
};

const getSeriesForBlog = async (req, res) => {
    try {
        const { blogSlug } = req.params;
        const blog = await Blog.findOne({ blogId: blogSlug }).select('_id');
        if (!blog) return res.status(200).json({ series: null });
        const item = await Series.findOne({ stories: blog._id })
            .populate({
                path: 'stories',
                select: 'blogId title -_id',
            });
        if (!item) return res.status(200).json({ series: null });

        const stories = item.stories || [];
        const index = stories.findIndex((s) => s.blogId === blogSlug);
        return res.status(200).json({
            series: {
                slug: item.slug,
                title: item.title,
                description: item.description,
                totalParts: stories.length,
                partNumber: index >= 0 ? index + 1 : null,
                prevStory: index > 0 ? stories[index - 1] : null,
                nextStory: index >= 0 && index < stories.length - 1 ? stories[index + 1] : null,
            },
        });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: 'Something went wrong' });
    }
};

const createSeries = async (req, res) => {
    try {
        const title = (req.body?.title || '').trim();
        const description = (req.body?.description || '').trim();
        const blogIds = Array.isArray(req.body?.blogIds) ? req.body.blogIds : [];
        if (!title) return res.status(400).json({ error: 'Series title is required' });

        let slug = slugify(title);
        const existing = await Series.findOne({ slug });
        if (existing) slug = `${slug}-${nanoid(5)}`;

        let orderedStoryObjectIds = [];
        if (blogIds.length > 0) {
            const matched = await Blog.find({ blogId: { $in: blogIds }, author: req.user._id }).select('_id blogId');
            orderedStoryObjectIds = blogIds
                .map((bid) => matched.find((m) => m.blogId === bid)?._id)
                .filter(Boolean);
        }

        const item = await Series.create({
            slug,
            title,
            description,
            owner: req.user._id,
            stories: orderedStoryObjectIds,
        });
        return res.status(200).json({ series: item });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: 'Something went wrong' });
    }
};

const addStoryToSeries = async (req, res) => {
    try {
        const { slug } = req.params;
        const { blogId } = req.body;
        const item = await Series.findOne({ slug, owner: req.user._id });
        if (!item) return res.status(404).json({ error: 'Series not found' });
        const blog = await Blog.findOne({ blogId, author: req.user._id });
        if (!blog) return res.status(404).json({ error: 'Story not found' });

        if (!item.stories.some((id) => id.toString() === blog._id.toString())) {
            item.stories.push(blog._id);
            await item.save();
        }
        return res.status(200).json({ status: 'ok', count: item.stories.length });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: 'Something went wrong' });
    }
};

const removeStoryFromSeries = async (req, res) => {
    try {
        const { slug } = req.params;
        const { blogId } = req.body;
        const item = await Series.findOne({ slug, owner: req.user._id });
        if (!item) return res.status(404).json({ error: 'Series not found' });
        const blog = await Blog.findOne({ blogId });
        if (!blog) return res.status(404).json({ error: 'Story not found' });

        item.stories = item.stories.filter((id) => id.toString() !== blog._id.toString());
        await item.save();
        return res.status(200).json({ status: 'ok', count: item.stories.length });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: 'Something went wrong' });
    }
};

const reorderSeriesStories = async (req, res) => {
    try {
        const { slug } = req.params;
        const order = Array.isArray(req.body?.order) ? req.body.order : [];
        const item = await Series.findOne({ slug, owner: req.user._id });
        if (!item) return res.status(404).json({ error: 'Series not found' });

        const docs = await Blog.find({ _id: { $in: item.stories } }).select('_id blogId');
        const slugToId = new Map(docs.map((d) => [d.blogId, d._id]));

        const reordered = [];
        const used = new Set();
        for (const bid of order) {
            const oid = slugToId.get(bid);
            if (oid && !used.has(oid.toString())) {
                reordered.push(oid);
                used.add(oid.toString());
            }
        }
        // Keep any remaining stories not listed in order
        for (const oid of item.stories) {
            if (!used.has(oid.toString())) {
                reordered.push(oid);
            }
        }

        item.stories = reordered;
        await item.save();
        return res.status(200).json({ status: 'ok' });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: 'Something went wrong' });
    }
};

const deleteSeries = async (req, res) => {
    try {
        const { slug } = req.params;
        const deleted = await Series.findOneAndDelete({ slug, owner: req.user._id });
        if (!deleted) return res.status(404).json({ error: 'Series not found' });
        return res.status(200).json({ status: 'ok' });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: 'Something went wrong' });
    }
};

module.exports = {
    getAllSeries,
    getSeriesBySlug,
    getSeriesForBlog,
    createSeries,
    addStoryToSeries,
    removeStoryFromSeries,
    reorderSeriesStories,
    deleteSeries,
};
