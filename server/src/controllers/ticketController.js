const multer = require('multer');
const model = require('../models/ticketModel');
const chatModel = require('../models/chatModel');
const { TICKET_STATUS, SOCKET_EVENTS } = require('../../../shared/ws_events');

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'application/zip',
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'), false);
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
}).array('files', 5); // Max 5 files

const handleUpload = async (req, res) => {
  try {
    // Use multer upload middleware
    const uploadMiddleware = upload.array('files', 5); // Max 5 files

    uploadMiddleware(req, res, async (err) => {
      if (err instanceof multer.MulterError) {
        return res.status(400).json({
          error: true,
          message: 'File upload error',
          details: err.message,
        });
      } else if (err) {
        return res.status(400).json({
          error: true,
          message: err.message,
        });
      }

      // Process each file and save to the database
      const fileDataPromises = req.files.map((file) =>
        model.createTicketAsset({
          message_id: req.params.msgId,
          name: file.originalname,
          type: file.mimetype,
          size: file.size,
          data: file.buffer,
        })
      );

      const savedFiles = await Promise.all(fileDataPromises);

      res.json({
        error: false,
        message: 'Files uploaded and saved successfully',
        files: savedFiles,
      });
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      error: true,
      message: 'Server error during upload',
    });
  }
};

const TICKET_CREATION_STEPS = {
  INIT: 'INIT',
  TITLE: 'TITLE',
  DESCRIPTION: 'DESCRIPTION',
  PRIORITY: 'PRIORITY',
  CONFIRM: 'CONFIRM',
  COMPLETE: 'COMPLETE',
};

const TICKET_PRIORITIES = ['Low', 'Medium', 'High'];

class TicketCreationSession {
  constructor(chatId, userId, siteId) {
    this.chatId = chatId;
    this.userId = userId;
    this.siteId = siteId;
    this.currentStep = TICKET_CREATION_STEPS.INIT;
    this.ticketData = {
      title: '',
      description: '',
      priority: '',
      chatId: chatId,
      userId: userId,
      siteId: siteId,
    };
  }

  getCurrentPrompt() {
    switch (this.currentStep) {
      case TICKET_CREATION_STEPS.INIT:
        return "I'll help you create a support ticket. What would you like to set as the ticket title?";
      case TICKET_CREATION_STEPS.TITLE:
        return 'Please provide a detailed description of the issue:';
      case TICKET_CREATION_STEPS.DESCRIPTION:
        return 'What priority level would you assign to this ticket? (Low/Medium/High)';
      case TICKET_CREATION_STEPS.PRIORITY:
        return `Please confirm the ticket details:\nTitle: ${this.ticketData.title}\nDescription: ${this.ticketData.description}\nPriority: ${this.ticketData.priority}\n\nType 'yes' to confirm or 'no' to cancel.`;
      default:
        return null;
    }
  }

  setResponse(response) {
    switch (this.currentStep) {
      case TICKET_CREATION_STEPS.INIT:
        this.ticketData.title = response;
        this.currentStep = TICKET_CREATION_STEPS.TITLE;
        break;
      case TICKET_CREATION_STEPS.TITLE:
        this.ticketData.description = response;
        this.currentStep = TICKET_CREATION_STEPS.DESCRIPTION;
        break;
      case TICKET_CREATION_STEPS.DESCRIPTION:
        const priority = response.toLowerCase();
        if (!TICKET_PRIORITIES.map((p) => p.toLowerCase()).includes(priority)) {
          return { error: 'Please select a valid priority level: Low, Medium, or High' };
        }
        this.ticketData.priority = priority.charAt(0).toUpperCase() + priority.slice(1);
        this.currentStep = TICKET_CREATION_STEPS.PRIORITY;
        break;
      case TICKET_CREATION_STEPS.PRIORITY:
        if (response.toLowerCase() === 'yes') {
          this.currentStep = TICKET_CREATION_STEPS.COMPLETE;
        } else if (response.toLowerCase() === 'no') {
          return { cancelled: true };
        } else {
          return { error: "Please respond with 'yes' to confirm or 'no' to cancel" };
        }
        break;
    }
    return { prompt: this.getCurrentPrompt() };
  }

  isComplete() {
    return this.currentStep === TICKET_CREATION_STEPS.COMPLETE;
  }

  getTicketData() {
    return this.ticketData;
  }
}

// Store active ticket creation sessions
const activeSessions = new Map();

const handleTicketCreation = async (io, socket, message) => {
  const chatId = message.chatId;
  let session = activeSessions.get(chatId);

  try {
    // Initialize new session if none exists
    if (!session) {
      session = new TicketCreationSession(chatId, socket.userId, socket.siteId);
      activeSessions.set(chatId, session);

      // Send initial prompt
      const initialPrompt = session.getCurrentPrompt();
      await sendBotMessage(io, socket, chatId, initialPrompt);
      return;
    }

    // Process user response
    const result = session.setResponse(message.content);

    // Handle errors
    if (result.error) {
      await sendBotMessage(io, socket, chatId, result.error);
      return;
    }

    // Handle cancellation
    if (result.cancelled) {
      await sendBotMessage(io, socket, chatId, 'Ticket creation cancelled. How else can I help you?');
      activeSessions.delete(chatId);
      return;
    }

    // If session is complete, create the ticket
    if (session.isComplete()) {
      const ticketData = session.getTicketData();
      const uniqueIdentifier = `TLK-${Math.random().toString(36).substring(2, 4).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Date.now()}`;

      // Create ticket with attached files if any
      const ticket = await model.createTicket({
        ticket_uuid: uniqueIdentifier,
        ...ticketData,
        status_id: TICKET_STATUS.OPEN,
      });

      // Process any attached files in the message
      if (message.files && message.files.length > 0) {
        const filePromises = message.files.map((file) =>
          model.createTicketAsset({
            message_id: message.messageId,
            file_name: file.name,
            file_type: file.type,
            file_size: file.size,
            data: file.data,
          })
        );
        await Promise.all(filePromises);
      }

      // Notify support about new ticket
      io.to('support').emit(SOCKET_EVENTS.NEW_TICKET, {
        ...ticket,
        timestamp: new Date().toISOString(),
      });

      // Send confirmation to user
      await sendBotMessage(
        io,
        socket,
        chatId,
        `Ticket created successfully!\nTicket ID: ${ticket.ticket_uuid}\nWe'll get back to you soon. How else can I help you?`
      );

      // Clean up session
      activeSessions.delete(chatId);
      return;
    }

    // Send next prompt
    if (result.prompt) {
      await sendBotMessage(io, socket, chatId, result.prompt);
    }
  } catch (error) {
    console.error('Ticket creation error:', error);
    await sendBotMessage(io, socket, chatId, 'Sorry, there was an error creating your ticket. Please try again later.');
    activeSessions.delete(chatId);
  }
};

// Handle ticket status updates
const handleTicketStatusUpdate = async (io, socket, data) => {
  try {
    const { ticketId, status } = data;
    const ticket = await model.updateTicketStatus(ticketId, status);

    io.to(`ticket:${ticketId}`).emit(SOCKET_EVENTS.TICKET_UPDATED, {
      ...ticket,
      timestamp: new Date().toISOString(),
    });

    // If status is resolved, send notification to user
    if (status === TICKET_STATUS.RESOLVED) {
      await sendBotMessage(
        io,
        socket,
        ticket.chat_id,
        `Your ticket #${ticket.ticket_uuid} has been marked as resolved. If you're satisfied with the resolution, the ticket will be closed. If you need further assistance, please let us know.`
      );
    }

    return ticket;
  } catch (error) {
    console.error('Update ticket status error:', error);
    throw new Error('Failed to update ticket status');
  }
};

// Handle ticket assignment
const handleTicketAssignment = async (io, socket, data) => {
  try {
    const { ticketId, agentId } = data;
    const ticket = await model.assignTicket(ticketId, agentId);

    io.to(`ticket:${ticketId}`).emit(SOCKET_EVENTS.TICKET_ASSIGNED, {
      ...ticket,
      timestamp: new Date().toISOString(),
    });

    // Notify user about ticket assignment
    await sendBotMessage(
      io,
      socket,
      ticket.chat_id,
      `Your ticket #${ticket.ticket_uuid} has been assigned to a support agent and is being reviewed.`
    );

    return ticket;
  } catch (error) {
    console.error('Assign ticket error:', error);
    throw new Error('Failed to assign ticket');
  }
};

// Handler for checking if user is in ticket creation process
const isInTicketCreation = (chatId) => {
  return activeSessions.has(chatId);
};

const sendBotMessage = async (io, socket, chatId, content) => {
  const botMessage = await chatModel.addMessage({
    chatId: chatId,
    content: content,
    senderType: 'bot',
  });

  socket.emit('chat_message', {
    ...botMessage,
    timestamp: new Date().toISOString(),
  });
};

module.exports.getAllTickets = async (req, res) => {
  try {
    const tickets = await ticketModel.getAllTickets();
    res.status(200).json(tickets);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve tickets' });
  }
};

module.exports.getUniqueTicket = async (req, res) => {
  const { ticket_id } = req.params;
  try {
    const ticket = await ticketModel.getUniqueTicket(ticket_id);
    if (ticket) {
      res.status(200).json(ticket);
    } else {
      res.status(404).json({ error: 'Ticket not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve ticket' });
  }
};

module.exports.createTicket = async (req, res) => {
  const data = req.body;
  try {
    const newTicket = await ticketModel.createTicket(data);
    res.status(201).json(newTicket);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create ticket' });
  }
};

module.exports.updateTicket = async (req, res) => {
  const { ticket_id } = req.params;
  const data = req.body;
  try {
    const updatedTicket = await ticketModel.updateTicket(ticket_id, data);
    res.status(200).json(updatedTicket);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update ticket' });
  }
};

module.exports.deleteTicket = async (req, res) => {
  const { ticket_id } = req.params;
  try {
    await ticketModel.deleteTicket(ticket_id);
    res.status(200).json({ message: 'Ticket deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete ticket' });
  }
};

module.exports = {
  handleUpload,
  handleTicketCreation,
  handleTicketStatusUpdate,
  handleTicketAssignment,
  isInTicketCreation,
};
