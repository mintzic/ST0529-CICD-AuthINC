const express = require('express');
const router = express.Router();

const jwtMiddleware = require('../middleware/jwtMiddleware');
const chatController = require('../controllers/chatController');
const multer = require('multer');

const path = require('path');
const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, 
});

router.get('/', chatController.getAllChats);
router.get('/:chat_id', chatController.getUniqueChat);
router.post('/nc', jwtMiddleware.verifyToken, chatController.newChatSession);
router.delete('/:chat_id', chatController.deleteChat);
router.delete('/:chat_id/m/:message_id', chatController.deleteMessage);

router.get('/p/:chat_id', chatController.getChatProfiles);

router.get('/s/:chat_id', chatController.getChatSettings);
router.put('/s/:chat_id', chatController.updateChatSettings);

router.post('/m', chatController.newMessage);

module.exports = router;
