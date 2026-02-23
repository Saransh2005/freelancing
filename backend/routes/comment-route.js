const express = require('express');
const commentController = require('../controller/comment-controller');
const checkAuth = require('../middleware/check-auth');

const router = express.Router();

router.get('/:pid', commentController.getCommentsByProduct);

router.use(checkAuth);

router.post('/add', commentController.addComment);

module.exports = router;
