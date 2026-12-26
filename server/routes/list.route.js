const router = require('express').Router();
const { isAuthenticated } = require('../middlewares/auth.middleware');
const { getMyLists, createList, deleteList, toggleStoryInList } = require('../controllers/list.controller');

router.get('/', isAuthenticated, getMyLists);
router.post('/', isAuthenticated, createList);
router.delete('/:listId', isAuthenticated, deleteList);
router.post('/:listId/toggle', isAuthenticated, toggleStoryInList);

module.exports = router;
