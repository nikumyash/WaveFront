const router = require('express').Router();
const { isAuthenticated } = require('../middlewares/auth.middleware');
const { getHighlights, createHighlight, deleteHighlight } = require('../controllers/highlight.controller');

router.get('/:blogSlug', isAuthenticated, getHighlights);
router.post('/:blogSlug', isAuthenticated, createHighlight);
router.delete('/:id', isAuthenticated, deleteHighlight);

module.exports = router;
