const model = require('../models/ticketModel');
const chatModel = require('../models/chatModel');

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
      const ticket = await model.createTicket(ticketData);

      // Notify support about new ticket
      io.to('support').emit('new_ticket', {
        ...ticket,
        timestamp: new Date().toISOString(),
      });

      // Send confirmation to user
      await sendBotMessage(
        io,
        socket,
        chatId,
        `Ticket created successfully!\nTicket ID: ${ticket.id}\nWe'll get back to you soon. How else can I help you?`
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

const isInTicketCreation = (chatId) => {
  return activeSessions.has(chatId);
};

module.exports = {
  handleTicketCreation,
  isInTicketCreation,
};
