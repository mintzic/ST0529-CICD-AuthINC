const model = require('../models/chatModel');
const ticketModel = require('../models/ticketModel');
const ticketController = require('./ticketController');
const { CHAT_STATUS } = require('../lib/ws_events');
const { messagePlaceholder, chatPlaceholder, ticketPlaceholder } = require('../lib/ws_helpers');

async function handleConnection(io, socket) {
  try {
    if (socket.userType === 'support') {
      // Join support room
      socket.join('support');
      socket.join(`support:${socket.userId}`);

      // Send active chats list
      const activeChats = await model.getActiveSupportChats(parseInt(socket.userId));
      socket.emit(
        'active_chats',
        activeChats.map((c) => chatPlaceholder(c))
      );

      // Send all tickets list
      // const allTickets = await ticketModel.getAllTickets();
      // socket.emit(
      //   'all_tickets',
      //   allTickets.map((t) => ticketPlaceholder(t))
      // );
    } else {
      // Find or create chat for user
      const userId = !isNaN() ? socket.userId : null;
      const socketId = typeof socket.userId === 'string' ? socket.userId : null;

      const chat = await model.createChat(userId, socket.siteId, socketId);

      // Join chat room
      socket.join(`chat:${chat.chat_id}`);

      // Send welcome message
      const welcomeMsg = await model.addMessage({
        chatId: chat.chat_id,
        content: 'Welcome! How can I assist you today?',
        senderType: 'bot',
      });

      socket.emit('chat_message', messagePlaceholder(welcomeMsg));

      // Send active chats list to support room
      const activeChats = await model.getActiveSupportChats();
      io.to('support').emit(
        'active_chats',
        activeChats.map((c) => chatPlaceholder(c))
      );

      // Send all tickets list to support room
      // const allTickets = await ticketModel.getAllTickets();
      // io.to('support').emit(
      //   'all_tickets',
      //   allTickets.map((t) => ticketPlaceholder(t))
      // );

      // Send active ticket list to support room
      // const activeTickets = await ticketModel.getActiveTickets();
      // io.to('support').emit('active_tickets', activeTickets);
    }
  } catch (error) {
    throw new Error('Connection handler failed: ' + error.message);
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
      ticketId: message.ticketId,
      senderId: socket.userId, // This senderId can be String or Integer
      content: message.content,
      senderType: socket.userType,
    });

    const chat = await model.getChatById(message.chatId);

    // If chat has support assigned
    if (chat.support_id) {
      socket.to(`chat:${message.chatId}`).emit('chat_message', messagePlaceholder(newMessage));
      return;
    }

    // Check if user is in ticket creation flow
    if (ticketController.isInTicketCreation(message.chatId)) {
      console.log('In Ticket Creation Flow', message);

      await ticketController.handleTicketCreation(io, socket, message);
      return;
    }

    // Check for ticket creation intent
    const isTicketIntent =
      message.content.toLowerCase().includes('create ticket') ||
      message.content.toLowerCase().includes('submit ticket') ||
      message.content.toLowerCase().includes('open ticket');

    if (isTicketIntent) {
      console.log('In Ticket Intent', message);

      await ticketController.handleTicketCreation(io, socket, message);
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
        socket.emit('chat_message', messagePlaceholder({ ...botMessage, content: c }));
      });
    } else {
      await suggestTicketCreation(io, socket, message);
    }
  } catch (error) {
    throw new Error('Message handler failed: ' + error.message);
  }
}

async function notifySupportMember(io, socket, message) {
  try {
    // update chat status
    await model.updateChatStatus(message.chatId, socket.userId, CHAT_STATUS.PENDING_SUPPORT);

    const systemMessage = await model.addMessage({
      chatId: message.chatId,
      content: "I'll connect you with a support representative. Please wait...",
      senderType: 'bot',
    });

    socket.emit('chat_message', messagePlaceholder(systemMessage));

    // Notify support about new chat
    io.to('support').emit('new_chat', {
      chatId: message.chatId,
      userId: socket.userId,
      siteId: socket.siteId,
      lastMessage: message.content,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    throw new Error('Notify support handler failed: ' + error.message);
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

    socket.emit('chat_message', messagePlaceholder(suggestTicket));

    // Listen for user's response to ticket suggestion
    const handleTicketResponse = async (response) => {
      if (response.content.toLowerCase() === 'yes') {
        console.log('User response: ', response);

        // Clear the previous content
        await ticketController.handleTicketCreation(io, socket, message);
      } else {
        await notifySupportMember(io, socket, message);
      }
    };

    // Add temporary listener for ticket suggestion response
    const tempListener = async (nextMessage) => {
      if (nextMessage.chatId === message.chatId) {
        socket.removeListener('chat_message', tempListener);
        await handleTicketResponse(nextMessage);
      }
    };

    socket.on('chat_message', tempListener);
  } catch (error) {
    throw new Error('Ticket suggestion handler failed: ' + error.message);
  }
}

async function handlePickChat(io, socket, chatId) {
  try {
    const user_id = parseInt(socket.userId);
    const chat_id = parseInt(chatId);

    const chat = await model.getChatById(chat_id);

    if (!chat || chat.support_id) {
      throw new Error(chat.support_id ? 'Chat already picked by another support member' : 'Invalid chat ID');
    }

    // Assign support to chat
    await model.assignSupportToChat(chat_id, user_id);

    // Join chat room
    socket.join(`chat:${chatId}`);

    // Get chat history
    const chatMsgHistory = await model.getChatMsgHistory(chat_id);
    socket.emit(
      'chat_history',
      chatMsgHistory.map((msg) => messagePlaceholder(msg))
    );

    // System message about support joining
    const systemMessage = await model.addMessage({
      chatId: chat_id,
      content: 'Support representative has joined the chat',
      senderType: 'system',
    });

    // Broadcast system message
    io.to(`chat:${chatId}`).emit('chat_message', messagePlaceholder(systemMessage));

    // Update other support members
    const activeChats = await model.getActiveSupportChats(parseInt(socket.userId));
    socket.emit(
      'active_chats',
      activeChats.map((c) => chatPlaceholder(c))
    );
    socket.broadcast.to('support').emit(
      'active_chats',
      activeChats.map((c) => chatPlaceholder(c))
    );

    // Update chat status
    await model.updateChatStatus(chat_id, socket.userId, CHAT_STATUS.IN_PROGRESS);
  } catch (error) {
    throw new Error('Pick chat handler failed: ' + error.message);
  }
}

async function handleChatHistory(io, socket, chatId) {
  try {
    const chat_id = parseInt(chatId);
    // Get chat history
    const chatMsgHistory = await model.getChatMsgHistory(chat_id);
    socket.emit(
      'chat_history',
      chatMsgHistory.map((msg) => messagePlaceholder(msg))
    );
  } catch (error) {
    throw new Error('Chat history handler failed: ' + error.message);
  }
}

async function handleChatClosed(io, socket, chatId) {
  try {
    const chat = await model.getChatById(chatId);

    if (!chat || chat.status === CHAT_STATUS.CLOSED) {
      throw new Error('Invalid chat or already closed');
    }

    // Add closing message
    const systemMessage = await model.addMessage({
      chatId: chatId,
      content: 'Chat has been closed',
      senderType: 'system',
    });

    // Broadcast closing message
    io.to(`chat:${chatId}`).emit('chat_message', messagePlaceholder(systemMessage));

    // Update chat status
    await model.updateChatStatus(chatId, socket.userId, CHAT_STATUS.CLOSED);

    // Notify all participants
    io.to(`chat:${chatId}`).emit('chat_closed', { chatId });

    // Update support's active chats list
    const activeChats = await model.getActiveSupportChats();
    io.to('support').emit(
      'active_chats',
      activeChats.map((c) => chatPlaceholder(c))
    );
  } catch (error) {
    throw new Error('Close chat handler failed: ' + error.message);
  }
}

async function handleDisconnection(io, socket) {
  try {
    if (socket.userType === 'support') {
      const user_id = parseInt(socket.userId);
      await model.disconnectSupport(user_id);
      console.log('Support Disconnected');
    } else {
      const user_id = parseInt(socket.userId);
      const chat = await model.getChatByUserId(user_id);
      console.log(socket.userId);
      console.log('Chat: ', chat);

      if (chat) {
        await model.updateChatStatus(socket.chatId, socket.userId, CHAT_STATUS.CLOSED);
        console.log('Chat Closed');
      }
    }
  } catch (error) {
    throw new Error('Disconnect handler failed: ' + error.message);
  }
}

module.exports = {
  handleConnection,
  handleMessage,
  handlePickChat,
  handleChatHistory,
  handleChatClosed,
  handleDisconnection,
};
