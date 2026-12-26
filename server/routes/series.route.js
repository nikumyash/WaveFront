const router = require('express').Router();
const { isAuthenticated, checkUser } = require('../middlewares/auth.middleware');
const {
    getAllSeries,
    getSeriesBySlug,
    getSeriesForBlog,
    createSeries,
    addStoryToSeries,
    removeStoryFromSeries,
    reorderSeriesStories,
    deleteSeries,
} = require('../controllers/series.controller');

router.get('/', checkUser, getAllSeries);
router.get('/for-blog/:blogSlug', getSeriesForBlog);
router.get('/:slug', checkUser, getSeriesBySlug);
router.post('/', isAuthenticated, createSeries);
router.post('/:slug/add', isAuthenticated, addStoryToSeries);
router.post('/:slug/remove', isAuthenticated, removeStoryFromSeries);
router.post('/:slug/reorder', isAuthenticated, reorderSeriesStories);
router.delete('/:slug', isAuthenticated, deleteSeries);

module.exports = router;
