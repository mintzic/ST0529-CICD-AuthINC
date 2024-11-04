const express = require('express');
const router = express.Router();

const chatController = require('../controllers/chatController');
const multer = require('multer');

// configuration
const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

// limiting the file size
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

// add a message sound file:
// adding an MP3 file named 'message-sound.mp3' in the public directory

router.get('/', chatController.getAllChats);
router.get('/:chat_id', chatController.getUniqueChat);
router.post('/nc', jwtMiddleware.verifyToken, chatController.newChatSession);
router.delete('/:chat_id', chatController.deleteChat);
router.delete('/:chat_id/m/:message_id', chatController.deleteMessage);

// used to get the user profile details
// ensure to add on the endpoint used from the other group for the endpoint to get all images to update profile image
router.get('/p/:chat_id', ticketController.getChatProfiles);
router.put('/p/:chat_id', chatController.updateChatProfiles); // tbc on the usage

// used for chat settings
router.get('/s/:chat_id', chatController.getChatSettings);
router.put('/s/:chat_id', chatController.updateChatSettings);

// used to upload files
router.post('/uploads', upload.single('file'), chatController.uploadFile);

module.exports = router;

// ensure to add on the endpoint used from the other group for the endpoint to get all images to update profile image
// consider filtering the active chats
