const express = require('express');
const router = express.Router();
const chatController = require('..controllers/chatController');
const multer = require('multer');

router.get('/', chatController.getAllChats);
router.get('/:chat_id', chatController.getUniqueChat);
router.delete('/:chat_id', chatController.deleteChat);
router.delete('/:chat_id/m/:message_id', chatController.deleteMessage);

// used to get the user profile details 
// ensure to add on the endpoint used from the other group for the endpoint to get all images to update profile image
router.get('/p/:chat_id', ticketController.getChatProfiles);
router.put('/p/:chat_id', chatController.updateChatProfiles); // tbc on the usage 

// used for chat settings
router.get('/s/:chat_id', chatController.getChatSettings);
router.put('/s/:chat_id', chatController.updateChatSettings);

module.exports = router;
