const express = require('express');
const router = express.Router();
const emailController = require('../controllers/emailController');
const jwtMiddleware = require('../middleware/jwtMiddleware');
const siteMiddleware = require('../middleware/siteMiddleware');
const logRequestMiddleware = require('../middleware/logRequestMiddleware');
// Test endpoint
router.get('/test', (req, res) => {
  res.json({ message: 'Email routes working' });
});

// Create a new template
router.post('/templates', emailController.createTemplate);

// Get all templates for a user and site
router.get('/templates', emailController.getTemplates);

// Get public templates
router.get('/templates/public', emailController.getPublicTemplates);

// Update template
router.put('/templates/:templateId', emailController.updateTemplate);

// Delete template
router.delete('/templates/:templateId', emailController.deleteTemplate);
router.post('/send', emailController.sendCustomEmail);


router.post(
  '/sendC',
  // jwtMiddleware.verifyToken,
  // siteMiddleware.getSiteIdBySiteApiKey,
  emailController.createCustomEmailTask,
  // logRequestMiddleware.logRequestMiddleware
);
module.exports = router;
