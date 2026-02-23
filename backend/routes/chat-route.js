const express = require('express');
const chatController = require('../controller/chat-controller');
const checkAuth = require('../middleware/check-auth');

const router = express.Router();

router.use(checkAuth);

router.get('/conversations/:userId', chatController.getConversations);
router.get('/:userId/:contactId', chatController.getMessages);
router.post('/send', chatController.sendMessage);

module.exports = router;
