const express = require('express');
const multer = require('multer');
const router = express.Router();
const mailController = require('../controllers/mailController');
const templateController = require('../controllers/templateController');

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

router.get('/test', (req, res) => {
  res.json({ message: 'Email routes working' });
});

// Create a new template
router.post('/templates',  jwtMiddleware.verifyToken, templateController.createTemplate);

// Get all templates for a user and site
router.get('/templates',  jwtMiddleware.verifyToken, templateController.getTemplates);

// Get public templates
router.get('/templates/public',  jwtMiddleware.verifyToken, templateController.getPublicTemplates);

// Update template
router.put('/templates/:templateId',  jwtMiddleware.verifyToken, templateController.updateTemplate);

// Delete template
router.delete('/templates/:templateId',  jwtMiddleware.verifyToken, templateController.deleteTemplate);
router.post('/send', mailController.sendCustomEmail);

router.post(
  '/sendC',
  jwtMiddleware.verifyToken,
  // siteMiddleware.getSiteIdBySiteApiKey,
  templateController.createCustomEmailTask
  // logRequestMiddleware.logRequestMiddleware
);

module.exports = router;
