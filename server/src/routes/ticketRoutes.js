// const express = require('express');
// const router = express.Router();

// const ticketController = require('../controllers/ticketController');
// const roleController = require('../controllers/roleController');
// const jwtMiddleware = require('../middleware/jwtMiddleware');

// router.get('/', ticketController.getAllTickets);
// router.get('/:ticket_id', ticketController.getUniqueTicket);

// // router.post('/up', ticketController.handleUpload);
// // router.post('/', jwtMiddleware.verifyToken, roleController.checkAdmin, ticketController.createTicket);

// // router.put('/:ticket_id', jwtMiddleware.verifyToken, roleController.checkAdmin, ticketController.updateTicket);

// // router.delete('/:ticket_id', jwtMiddleware.verifyToken, roleController.checkAdmin, ticketController.deleteTicket);

// router.post('/', ticketController.createTicket);

// router.put('/:ticket_id', ticketController.updateTicket);

// router.delete('/:ticket_id', ticketController.deleteTicket);

// module.exports = router;
