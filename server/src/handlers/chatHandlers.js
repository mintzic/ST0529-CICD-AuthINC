const model = require('../models/chatModel');
const ticketModel = require('../models/ticketModel');
const ticketCore = require('../core/ticketCore');
const { chat_status, ticket_status, socket_rooms, socket_events } = require('../lib/ws_events');
const { messagePlaceholder, chatPlaceholder } = require('../lib/ws_helpers');

async function handleConnection(io, socket) {
  try {
    if (socket.userType === socket_rooms.support) {
      console.log('Initializing support chatbot');
      await supportChatInit(io, socket);
    } else {
      console.log('Initializing client chatbot');
      // Find or create chat for user
      const userId = !isNaN(socket.userId) ? socket.userId : null;
      const socketId = typeof socket.userId === 'string' ? socket.userId : null;

      await clientChatInit(io, socket, userId, socketId);
    }
  } catch (error) {
    console.error('Chat connect error:', error);
    socket.emit(socket_events.error, {
      message: 'Error handle connection',
    });
  }
}

async function supportChatInit(io, socket) {
  try {
    socket.join(socket_rooms.support);
    socket.join(`${socket_rooms.support}:${socket.userId}`);

    const activeChats = await model.getActiveSupportChats(parseInt(socket.userId));
    socket.emit(
      socket_events.active_chats,
      activeChats.map((c) => chatPlaceholder(c))
    );
  } catch (error) {
    console.error('Support chat init error:', error);
    socket.emit(socket_events.error, {
      message: 'Error retrieving active chats',
    });
  }
}

async function clientChatInit(io, socket, userId, socketId) {
  try {
    const chat = await model.createChat(userId, socket.siteId, socketId, chat_status.pending_support);

    // Join chat room
    socket.join(`${socket_rooms.chat}:${chat.chat_id}`);

    // Send welcome message
    const welcomeMsg = await model.addMessage({
      chatId: chat.chat_id,
      content: 'Welcome! How can I assist you today?',
      senderType: 'bot',
    });

    socket.emit(socket_events.chat_message, messagePlaceholder(welcomeMsg));

    // Send active chats list to support room
    const activeChats = await model.getActiveSupportChats();
    io.to(socket_rooms.support).emit(
      socket_events.active_chats,
      activeChats.map((c) => chatPlaceholder(c))
    );
  } catch (error) {
    console.error('Client chat init error:', error);
    socket.emit(socket_events.error, {
      message: 'Error initializing chat',
    });
  }
}

async function handleMessage(io, socket, message) {
  try {
    if (!message.content || !message.chatId) {
      throw new Error('Invalid message format');
    }

    // Save message (users)
    const newMessage = await model.addMessage({
      chatId: message.chatId,
      senderId: socket.userId, // This senderId can be String or Integer
      content: message.content,
      senderType: socket.userType,
    });

    const chat = await model.getChatById(message.chatId);

    // If chat has support assigned
    if (chat.support_id) {
      socket
        .to(`${socket_rooms.chat}:${message.chatId}`)
        .emit(socket_events.chat_message, messagePlaceholder(newMessage));
      return;
    }

    // Check if user is in ticket creation flow
    if (ticketCore.isInTicketCreation(message.chatId)) {
      console.log('In Ticket Creation Flow', message);

      await ticketCore.handleTicketCreation(io, socket, message);
      return;
    }

    // Check for ticket creation intent
    const isTicketIntent =
      message.content.toLowerCase().includes('create ticket') ||
      message.content.toLowerCase().includes('submit ticket') ||
      message.content.toLowerCase().includes('open ticket');

    if (isTicketIntent) {
      console.log('In Ticket Intent', message);

      await ticketCore.handleTicketCreation(io, socket, message);
      return;
    }

    // If no support, check FAQs
    const faqMatches = await model.findMatchingFAQs(socket.siteId, message.content);

    if (faqMatches && faqMatches.matches.length > 0) {
      let content = []; // Using array to build content

      // Add header
      if (faqMatches.matches.length > 1) {
        content.push(`I found ${faqMatches.matches.length} relevant answers that might help:`);
      } else {
        content.push('I found this answer that might help:');
      }

      // Add each FAQ match
      faqMatches.matches.forEach((match, index) => {
        const relevanceIndicator = match.relevanceScore ? ` (Relevance: ${match.relevanceScore})` : '';
        content.push(`${index + 1}. **Q: ${match.question}**${relevanceIndicator}`);
        content.push(`${match.answer}`);
      });

      content.push("If you need more specific help, please let me know and I'll connect you with a support agent.");
      const botMessage = await model.addMessage({
        chatId: message.chatId,
        content: content.join('\n\n'),
        senderType: 'bot',
      });

      content.forEach((c) => {
        socket.emit(socket_events.chat_message, messagePlaceholder({ ...botMessage, content: c }));
      });
    } else {
      await suggestTicketCreation(io, socket, message);
    }
  } catch (error) {
    console.error('Chat message error:', error);
    socket.emit(socket_events.error, {
      message: 'Error sending message',
    });
  }
}

async function notifySupportMember(io, socket, message) {
  try {
    const chat = await model.getChatById(message.chatId);
    if (chat.support_id) {
      return;
    }
    // update chat status
    await model.updateChatStatus(message.chatId, chat_status.pending_support);

    const systemMessage = await model.addMessage({
      chatId: message.chatId,
      content: "I'll connect you with a support representative. Please wait...",
      senderType: 'bot',
    });

    socket.emit(socket_events.chat_message, messagePlaceholder(systemMessage));

    // Notify support about new chat
    io.to(socket_rooms.support).emit(socket_events.new_chat, {
      chatId: message.chatId,
      userId: socket.userId,
      siteId: socket.siteId,
      lastMessage: message.content,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Chat message error:', error);
    socket.emit(socket_events.error, {
      message: 'Error notifying support',
    });
  }
}

async function suggestTicketCreation(io, socket, message) {
  try {
    const suggestTicket = await model.addMessage({
      chatId: message.chatId,
      content:
        "I couldn't find a specific answer to your question. Would you like to create a support ticket? (Reply 'yes' to create a ticket, or continue chatting for other assistance)",
      senderType: 'bot',
    });

    socket.emit(socket_events.chat_message, messagePlaceholder(suggestTicket));

    // Listen for user's response to ticket suggestion
    const handleTicketResponse = async (response) => {
      if (response.content.toLowerCase() === 'yes') {
        // Clear the previous content
        await ticketCore.handleTicketCreation(io, socket, message);
      } else {
        await notifySupportMember(io, socket, message);
      }
    };

    // Add temporary listener for ticket suggestion response
    const tempListener = async (nextMessage) => {
      if (nextMessage.chatId === message.chatId) {
        socket.removeListener(socket_events.chat_message, tempListener);
        await handleTicketResponse(nextMessage);
      }
    };

    socket.on('chat_message', tempListener);
  } catch (error) {
    console.error('Chat notify error:', error);
    socket.emit(socket_events.error, {
      message: 'Error suggesting ticket creation',
    });
  }
}

/**
 * This function handles the creation of a new ticket in the chatHandler
 *
 * @param {*} io
 * @param {*} socket
 * @param {*} ticketData
 */
async function handleNewTicket(io, socket, ticketData) {
  try {
    console.log(ticketData);

    const uniqueIdentifier = `TLK-${Math.random().toString(36).substring(2, 4).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Date.now()}`;
    const userId = !isNaN(ticketData.userId) ? parseInt(ticketData.userId) : null;
    const socketId = typeof ticketData.userId === 'string' ? ticketData.userId : null;

    let userData;
    if (userId) {
      userData = await model.getUserData(parseInt(userId));
    }

    const ticket = await ticketModel.createTicket({
      ticket_uuid: uniqueIdentifier,
      email: userData.email || ticketData.email,
      title: ticketData.title,
      description: ticketData.description,
      priority: ticketData.priority.toUpperCase(),
      status_name: ticket_status.open,
      userId: userId,
      socketId: socketId,
    });

    // Notify support about new ticket
    io.to(socket_rooms.support).emit(socket_events.new_ticket, {
      ...ticket,
      timestamp: new Date().toISOString(),
    });

    const botMessage = await model.addMessage({
      chatId: ticketData.chatId,
      content: `Ticket created successfully!\nTicket ID: ${ticket.ticket_uuid}\nWe'll get back to you soon. How else can I help you?`,
      senderType: 'bot',
      senderId: socket.userId,
    });

    socket.emit('chat_message', messagePlaceholder(botMessage));
  } catch (error) {
    console.error('Create ticket error:', error);
    socket.emit(socket_events.error, {
      message: 'Error creating ticket',
    });
  }
}

async function handlePickChat(io, socket, chatId) {
  try {
    const user_id = parseInt(socket.userId);
    const chat_id = parseInt(chatId);

    const chat = await model.getChatById(chat_id);

    if (!chat || chat?.support_id) {
      throw new Error(chat.support_id ? 'Chat already picked by another support member' : 'Invalid chat ID');
    }

    // Assign support to chat
    await model.assignSupportToChat(chat_id, user_id);

    // Join chat room
    socket.join(`${socket_rooms.chat}:${chatId}`);

    // Get chat history
    const chatMsgHistory = await model.getChatMsgHistory(chat_id);
    socket.emit(
      socket_events.chat_history,
      chatMsgHistory.map((msg) => messagePlaceholder(msg))
    );

    // System message about support joining
    const systemMessage = await model.addMessage({
      chatId: chat_id,
      content: 'Support representative has joined the chat',
      senderType: 'system',
    });

    // Broadcast system message
    io.to(`${socket_rooms.chat}:${chatId}`).emit('chat_message', messagePlaceholder(systemMessage));

    // Update other support members
    const activeChats = await model.getActiveSupportChats(parseInt(socket.userId));
    socket.emit(
      socket_events.active_chats,
      activeChats.map((c) => chatPlaceholder(c))
    );
    socket.broadcast.to(socket_rooms.support).emit(
      socket_events.active_chats,
      activeChats.map((c) => chatPlaceholder(c))
    );

    // Update chat status
    await model.updateChatStatus(chat_id, chat_status.in_progress);
  } catch (error) {
    console.error('Chat message error:', error);
    socket.emit(socket_events.error, {
      message: 'Error Picking Chat',
    });
  }
}

async function handleChatHistory(io, socket, chatId) {
  try {
    const chat_id = parseInt(chatId);
    // Get chat history
    const chatMsgHistory = await model.getChatMsgHistory(chat_id);
    socket.emit(
      socket_events.chat_history,
      chatMsgHistory.map((msg) => messagePlaceholder(msg))
    );
  } catch (error) {
    console.error('Chat history error:', error);
    socket.emit(socket_events.error, {
      message: 'Error sending chat history',
    });
  }
}

async function handleChatClosed(io, socket, chatId) {
  try {
    const chat = await model.getChatById(parseInt(chatId));

    if (!chat || chat.um_status.status_name === chat_status.closed) {
      throw new Error('Invalid chat or already closed');
    }

    // Add closing message
    const systemMessage = await model.addMessage({
      chatId: chatId,
      content: 'Chat has been closed',
      senderType: 'system',
    });

    // Broadcast closing message
    io.to(`${socket_rooms.chat}:${chatId}`).emit(socket_events.chat_message, messagePlaceholder(systemMessage));

    // Update chat status
    await model.updateChatStatus(chatId, chat_status.closed);

    // Notify all participants
    io.to(`${socket_rooms.chat}:${chatId}`).emit(socket_events.chat_closed, { chatId });

    console.log('Chat: ', chat);

    await model.deleteChat(chat.chat_id);
    console.log('Chat Deleted');

    const activeChats = await model.getActiveSupportChats();
    io.to(socket_rooms.support).emit(
      socket_events.active_chats,
      activeChats.map((c) => chatPlaceholder(c))
    );
  } catch (error) {
    console.error('Chat message error:', error);
    socket.emit(socket_events.error, {
      message: 'Error closing Chat',
    });
  }
}

async function handleDisconnection(io, socket) {
  try {
    if (socket.userType === 'support') {
      const user_id = parseInt(socket.userId);
      await model.disconnectSupport(user_id);
      console.log('Support Disconnected');
    } else {
      const chat = await model.getChatByUserId(socket.userId);
      console.log('Chat: ', chat);

      if (chat) {
        await model.deleteChat(chat.chat_id);
        console.log('Chat Deleted');
      } else {
        throw new Error('No chat found for guest user');
      }
    }

    // Update other support about chat events
    const activeChats = await model.getActiveSupportChats();
    io.to(socket_rooms.support).emit(
      socket_events.active_chats,
      activeChats.map((c) => chatPlaceholder(c))
    );
  } catch (error) {
    console.error('Chat message error:', error);
    socket.emit(socket_events.error, {
      message: 'Error Disconnecting',
    });
  }
}

module.exports = {
  handleConnection,
  handleMessage,
  handlePickChat,
  handleChatHistory,
  handleNewTicket,
  handleChatClosed,
  handleDisconnection,
};
