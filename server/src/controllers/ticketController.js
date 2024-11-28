const model = require('../models/ticketModel');

module.exports.createAsset = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const asset = await model.addTicketAsset({
      contentId: req.body.contentId,
      fileName: req.file.originalname,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      filePath: req.file.path,
    });

    return res.status(201).json(asset);
  } catch (error) {
    console.error('Error creating asset:', error);
    return res.status(500).json({ error: 'Failed to create asset' });
  }
};

// ==============================================
//                 REST API 
//================================================
module.exports.getAllTickets = async (req, res) => {
  try {
    const tickets = await model.getAllTickets();
    return res.status(200).json(tickets);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get tickets' });
  }
};

module.exports.getTicketById = async (req, res) => {
  try {
    const ticketId = parseInt(req.params.id);
    const ticket = await model.getTicketById(ticketId);

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    return res.status(200).json(ticket);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get ticket' });
  }
};

module.exports.updateTicket = async (req, res) => {
  try {
    const ticketId = parseInt(req.params.id);
    const ticket = await model.updateTicket(ticketId, req.body);

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    return res.status(200).json(ticket);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update ticket' });
  }
};

module.exports.deleteTicket = async (req, res) => {
  try {
    const ticketId = parseInt(req.params.id);
    const ticket = await model.deleteTicket(ticketId);

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    return res.status(200).json(ticket);
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete ticket' });
  }
};