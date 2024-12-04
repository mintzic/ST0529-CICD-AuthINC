const express = require('express');
const router = express.Router();
const multer = require('multer');

const mailController = require('../controllers/mailController');
const notificationController = require('../controllers/notificationController');
const templateController = require('../controllers/templateController');
const logRestMiddleware = require('../middleware/logRestMiddleware');

const upload = multer();

router.use(logRestMiddleware);

router.post('/m/i', upload.single('file'), mailController.getEmails, mailController.createInviteTask);
router.post('/m/c', mailController.createEmailTask);
router.post('/m/r', mailController.createResetPasswordTask);
router.get('/templates', templateController.getTemplates);

router.post('/m/v', mailController.createVerificationTask);

router.post('/n', notificationController.createNotificationTask);
router.delete('/n', notificationController.deleteNotification);

module.exports = router;
