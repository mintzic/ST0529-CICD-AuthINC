const ticketModel = require('../models/ticketModel');
const { ticket_status } = require('../lib/ws_events');

// Socket-related controllers
module.exports.handleTicketMessage = async (io, socket, message) => {
  try {
    if (!message.content && (!message.files || message.files.length === 0)) {
      throw new Error('Message must contain content or files');
    }

    const ticketMessage = await ticketModel.addTicketMessage({
      ticketId: message.ticketId,
      content: message.content || '',
      senderId: socket.userId,
      senderType: socket.userType,
      files: message.files || [],
    });

    return ticketMessage;
  } catch (error) {
    console.error('Ticket message error:', error);
    throw error;
  }
};

// REST API controllers
module.exports.createTicket = async (req, res) => {
  try {
    const { title, description, email, priority } = req.body;
    const userId = req.user?.user_id;

    if (!title || !description || !priority) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const uniqueIdentifier = `TLK-${Math.random().toString(36).substring(2, 4).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Date.now()}`;

    const ticket = await ticketModel.createTicket({
      ticket_uuid: uniqueIdentifier,
      title,
      description,
      email: email || '',
      priority: priority.toUpperCase(),
      userId,
      status_name: ticket_status.open,
    });

    res.status(201).json(ticket);
  } catch (error) {
    console.error('Create ticket error:', error);
    res.status(500).json({ error: 'Failed to create ticket' });
  }
};

module.exports.getTicketById = async (req, res) => {
  try {
    const ticket = await ticketModel.getTicketById(parseInt(req.params.id));
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }
    res.json(ticket);
  } catch (error) {
    console.error('Get ticket error:', error);
    res.status(500).json({ error: 'Failed to get ticket' });
  }
};

module.exports.updateTicketStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const ticket = await ticketModel.updateTicketStatus(parseInt(req.params.id), status);
    res.json(ticket);
  } catch (error) {
    console.error('Update ticket status error:', error);
    res.status(500).json({ error: 'Failed to update ticket status' });
  }
};

module.exports.getTicketMessages = async (req, res) => {
  try {
    const messages = await ticketModel.getTicketMessageHistory(parseInt(req.params.id));
    res.json(messages);
  } catch (error) {
    console.error('Get ticket messages error:', error);
    res.status(500).json({ error: 'Failed to get ticket messages' });
  }
};

module.exports.deleteTicketMessage = async (req, res) => {
  try {
    await ticketModel.deleteTicketMessage(parseInt(req.params.messageId));
    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({ error: 'Failed to delete message' });
  }
};

module.exports.getActiveTickets = async (req, res) => {
  try {
    const tickets = await ticketModel.getActiveSupportTickets(req.user?.user_id);
    res.json(tickets);
  } catch (error) {
    console.error('Get active tickets error:', error);
    res.status(500).json({ error: 'Failed to get active tickets' });
  }
};

// File handling controllers
module.exports.handleFileUpload = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const fileUrls = req.files.map((file) => ({
      url: `/uploads/tickets/${file.filename}`,
      originalName: file.originalname,
      filename: file.filename,
      mimetype: file.mimetype,
      size: file.size,
      path: file.path,
    }));

    res.json(fileUrls);
  } catch (error) {
    console.error('File upload error:', error);
    res.status(500).json({ error: 'Failed to upload files' });
  }
};

module.exports.getTicketFile = async (req, res) => {
  try {
    const filePath = path.join(process.cwd(), 'uploads', 'tickets', req.params.filename);
    res.sendFile(filePath);
  } catch (error) {
    console.error('Get file error:', error);
    res.status(404).json({ error: 'File not found' });
  }
};
