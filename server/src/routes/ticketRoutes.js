const express = require('express');
const router = express.Router();
const ticketController = require('../controllers/ticketController');
const uploadMiddleware = require('../middleware/uploadMiddleware');
const jwtMiddleware = require('../middleware/jwtMiddleware');
const logRestMiddleware = require('../middleware/logRestMiddleware');

router.use(logRestMiddleware);

// File routes
router.post('/upload', jwtMiddleware.verifyToken, uploadMiddleware.upload, ticketController.handleFileUpload);

router.get('/files/:filename', ticketController.getTicketFile);

// Ticket routes
router.post('/', jwtMiddleware.verifyToken, ticketController.createTicket);

router.get('/active', jwtMiddleware.verifyToken, ticketController.getActiveTickets);

router.get('/:id', jwtMiddleware.verifyToken, ticketController.getTicketById);

router.patch('/:id/status', jwtMiddleware.verifyToken, ticketController.updateTicketStatus);

// Message routes
router.get('/:id/messages', jwtMiddleware.verifyToken, ticketController.getTicketMessages);

router.delete('/messages/:messageId', jwtMiddleware.verifyToken, ticketController.deleteTicketMessage);

module.exports = router;
