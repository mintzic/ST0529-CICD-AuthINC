const express = require('express');
const multer = require('multer');
const router = express.Router();
const mailController = require('../controllers/mailController');
const templateController = require('../controllers/templateController');

const jwtMiddleware = require('../middleware/jwtMiddleware');
const siteMiddleware = require('../middleware/siteMiddleware');
const logRequestMiddleware = require('../middleware/logRequestMiddleware');

const upload = multer();

router.post(
  '/c',
  jwtMiddleware.verifyToken,
  siteMiddleware.getSiteIdBySiteApiKey,
  mailController.createEmailTask,
  logRequestMiddleware.logRequestMiddleware
);
router.post(
  '/i',
  upload.single('file'),
  jwtMiddleware.verifyToken,
  siteMiddleware.getSiteIdBySiteApiKey,
  mailController.getEmails,
  mailController.createInviteTask,
  logRequestMiddleware.logRequestMiddleware
);
router.post('/v', mailController.createVerificationTask, logRequestMiddleware.logRequestMiddleware);
router.post(
  '/r',
  jwtMiddleware.verifyToken,
  siteMiddleware.getSiteIdBySiteApiKey,
  mailController.createResetPasswordTask,
  logRequestMiddleware.logRequestMiddleware
);

router.get('/test', (req, res) => {
  res.json({ message: 'Email routes working' });
});

// Create a new template
router.post('/templates', templateController.createTemplate);

// Get all templates for a user and site
router.get('/templates', templateController.getTemplates);

// Get public templates
router.get('/templates/public', templateController.getPublicTemplates);

// Update template
router.put('/templates/:templateId', templateController.updateTemplate);

// Delete template
router.delete('/templates/:templateId', templateController.deleteTemplate);
router.post('/send', mailController.sendCustomEmail);

router.post(
  '/sendC',
  // jwtMiddleware.verifyToken,
  // siteMiddleware.getSiteIdBySiteApiKey,
  templateController.createCustomEmailTask
  // logRequestMiddleware.logRequestMiddleware
);

module.exports = router;
