const model = require('../models/ticketModel');
const chatModel = require('../models/chatModel');
const { ticket_status, socket_events, socket_rooms } = require('../lib/ws_events');
const { messagePlaceholder } = require('../lib/ws_helpers');
const validator = require('validator');

const TICKET_CREATION_STEPS = {
  INIT: 'INIT',
  EMAIL: 'EMAIL',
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
      email: '',
      title: '',
      description: '',
      priority: '',
      chatId: chatId,
      userId: userId,
      siteId: siteId,
    };
  }

  getCurrentStep() {
    return this.currentStep;
  }

  getCurrentPrompt() {
    switch (this.currentStep) {
      case TICKET_CREATION_STEPS.INIT:
        return 'Please provide your email address so we can follow up on your request:';
      case TICKET_CREATION_STEPS.EMAIL:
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
        const email = response.trim();
        if (!validator.isEmail(email)) {
          return { error: 'Please provide a valid email address to continue' };
        }
        this.ticketData.email = email;
        this.currentStep = TICKET_CREATION_STEPS.EMAIL;
        break;
      case TICKET_CREATION_STEPS.EMAIL:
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
      console.log('Creating new TicketCreationSession', activeSessions.size, session.getCurrentStep());

      if (!isNaN(socket.userId)) {
        console.log('UserId in ticketCore: ', socket.userId);
        const userData = await chatModel.getUserData(parseInt(socket.userId));
        if (userData && userData.email) {
          console.log('User has email. Skipping step', session.getCurrentStep());
          session.ticketData.email = userData.email;
          session.currentStep = TICKET_CREATION_STEPS.EMAIL;
        }
      }
      // Send initial prompt
      const initialPrompt = session.getCurrentPrompt();
      await sendBotMessage(io, socket, chatId, initialPrompt);
      return;
    }

    // Skip the yes / no as title
    if (session.getCurrentStep() === TICKET_CREATION_STEPS.INIT && ['yes', 'no'].includes(message.content)) {
      console.log('Skipped');
      return;
    }

    // Process user response
    const result = session.setResponse(message.content);
    console.log('handleTicketCreation', result, message);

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
      const userId = !isNaN(socket.userId) ? parseInt(socket.userId) : null;
      const socketId = typeof socket.userId === 'string' ? socket.userId : null;

      console.log(ticketData);

      // Create ticket with attached files if any
      const ticket = await model.createTicket({
        ticket_uuid: uniqueIdentifier,
        chat_id: ticketData.chatId,
        email: ticketData.email,
        title: ticketData.title,
        description: ticketData.description,
        priority: ticketData.priority.toUpperCase(),
        userId: userId,
        socketId: socketId,
        status_name: ticket_status.open,
      });

      // Process any attached files in the message
      // if (message.files && message.files.length > 0) {
      //   const filePromises = message.files.map((file) =>
      //     model.createTicketAsset({
      //       message_id: message.messageId,
      //       file_name: file.name,
      //       file_type: file.type,
      //       file_size: file.size,
      //     })
      //   );
      //   await Promise.all(filePromises);
      // }

      // Notify support about new ticket
      io.to(socket_rooms.support).emit(socket_events.new_ticket, {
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

    io.to(`ticket:${ticketId}`).emit(socket_events.ticket_updated, {
      ...ticket,
      timestamp: new Date().toISOString(),
    });

    // If status is resolved, send notification to user
    if (status === ticket_status.resolved) {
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

    io.to(`ticket:${ticketId}`).emit(socket_events.ticket_assigned, {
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

  socket.emit('chat_message', messagePlaceholder(botMessage));
};

const getAllTickets = async (req, res) => {
  try {
    const tickets = await model.getAllTickets();

    if (!tickets || tickets.length === 0) {
      return res.status(200).json({ message: 'No tickets found', tickets: [] });
    }

    res.status(200).json(tickets);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve tickets' });
  }
};

const getUniqueTicket = async (req, res) => {
  const { ticket_id } = req.params;
  try {
    const ticket = await model.getUniqueTicket(ticket_id);
    if (ticket) {
      res.status(200).json(ticket);
    } else {
      res.status(404).json({ error: 'Ticket not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve ticket' });
  }
};

const createTicket = async (req, res) => {
  try {
    const uniqueIdentifier = `TLK-${Math.random().toString(36).substring(2, 4).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Date.now()}`;
    const { chat_id, email, title, description, priority, status_name } = req.body;

    // validate that required fields are present
    if (!chat_id || !email || !title || !description || !priority || !status_name) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const newTicket = await model.createTicket({
      ticket_uuid: uniqueIdentifier,
      chat_id: chat_id,
      email: email,
      title: title,
      description: description,
      priority: priority.toUpperCase(),
      status_name: status_name,
    }); // pass all data directly to model
    res.status(201).json(newTicket);
  } catch (error) {
    console.error('Error creating ticket:', error);
    res.status(500).json({ error: 'Failed to create ticket' });
  }
};

const updateTicket = async (req, res) => {
  const { ticket_id } = req.params;
  const { user_id, support_id, status_id, updated_at } = req.body;
  try {
    if (!ticket_id) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    const updatedTicket = await model.updateTicket(ticket_id, data);
    res.status(200).json(updatedTicket);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update ticket' });
  }
};

const deleteTicket = async (req, res) => {
  const { ticket_id } = req.params;
  try {
    await model.deleteTicket(ticket_id);
    res.status(200).json({ message: 'Ticket deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete ticket' });
  }
};

module.exports = {
  handleTicketCreation,
  handleTicketStatusUpdate,
  handleTicketAssignment,
  isInTicketCreation,
  getAllTickets,
  getUniqueTicket,
  createTicket,
  updateTicket,
  deleteTicket,
};
