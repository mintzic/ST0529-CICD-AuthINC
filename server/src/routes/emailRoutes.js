const express = require('express');
const emailController = require('../controllers/emailController');
const { verifyToken } = require('../middleware/jwtMiddleware');
const { getSiteIdBySiteApiKey } = require('../middleware/siteMiddleware');

const router = express.Router();

router.use(verifyToken);
router.use(getSiteIdBySiteApiKey);

router.post('/templates', emailController.createTemplate);
router.get('/templates', emailController.getTemplates);
router.put('/templates/:templateId', emailController.updateTemplate);
router.delete('/templates/:templateId/:deleteHash', emailController.deleteTemplate);

module.exports = router;