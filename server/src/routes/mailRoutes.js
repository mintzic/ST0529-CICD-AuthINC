const express = require('express');
const multer = require('multer');
const router = express.Router();
const mailController = require('../controllers/mailController');

const jwtMiddleware = require('../middleware/jwtMiddleware');
const siteMiddleware = require('../middleware/siteMiddleware');
const logRestMiddleware = require('../middleware/logRestMiddleware');

const upload = multer();

router.use(logRestMiddleware);

router.post('/c', jwtMiddleware.verifyToken, siteMiddleware.getSiteIdBySiteApiKey, mailController.createEmailTask);
router.post(
  '/i',
  upload.single('file'),
  jwtMiddleware.verifyToken,
  siteMiddleware.getSiteIdBySiteApiKey,
  mailController.getEmails,
  mailController.createInviteTask
);
router.post('/v', mailController.createVerificationTask);
router.post(
  '/r',
  jwtMiddleware.verifyToken,
  siteMiddleware.getSiteIdBySiteApiKey,
  mailController.createResetPasswordTask
);

module.exports = router;
