const express = require('express');
const router = express.Router();
const emailController = require('../controllers/emailController');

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

module.exports = router;
