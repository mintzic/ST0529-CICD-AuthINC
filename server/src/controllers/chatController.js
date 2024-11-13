const model = require('../models/chatModel');
const ticketController = require('./ticketController');
const { CHAT_STATUS } = require('../lib/ws_events');

async function handleConnection(io, socket) {
  try {
    if (socket.userType === 'support') {
      // Join support room
      socket.join('support');
      socket.join(`support:${socket.userId}`);

      // Send active chats list
      const activeChats = await model.getActiveSupportChats();
      socket.emit('active_chats', activeChats);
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

      socket.emit('chat_message', {
        chatId: welcomeMsg.chat_id,
        ticketId: welcomeMsg.ticket_id,
        senderType: 'bot',
        content: welcomeMsg.content,
        senderId: welcomeMsg.sender_id,
        timestamp: new Date().toISOString(),
      });

      // Send active chats list to support room
      const activeChats = await model.getActiveSupportChats();
      io.to('support').emit('active_chats', activeChats);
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
    await model.addMessage({
      chatId: message.chatId,
      ticketId: message.ticketId,
      senderId: socket.userId, // This senderId can be String or Integer
      content: message.content,
      senderType: socket.userType,
    });

    const chat = await model.getChatById(message.chatId);

    // If chat has support assigned
    if (chat.support_id) {
      socket.broadcast.to(`chat:${message.chatId}`).emit('chat_message', {
        chatId: message.chatId,
        ticketId: message.ticketId,
        senderId: socket.userId, // This senderId can be String or Integer
        content: message.content,
        senderType: socket.userType,
        timestamp: new Date().toISOString(),
      });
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
      let content =
        faqMatches.matches.length > 1 ? 'I found multiple answers that might help:\n\n' : 'Here is a solution\n\n';

      content += faqMatches.matches.map((match, index) => `${index + 1}. ${match.answer}`).join('\n\n');

      const botMessage = await model.addMessage({
        chatId: message.chatId,
        content: content,
        senderType: 'bot',
      });

      socket.emit('chat_message', {
        chatId: botMessage.chat_id,
        ticketId: botMessage.ticket_id,
        senderType: botMessage.sender_type,
        content: botMessage.content,
        senderId: botMessage.sender_id,
        timestamp: new Date().toISOString(),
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
    await model.updateChatStatus(message.chatId, CHAT_STATUS.PENDING_SUPPORT);

    const systemMessage = await model.addMessage({
      chatId: message.chatId,
      content: "I'll connect you with a support representative. Please wait...",
      senderType: 'bot',
    });

    socket.emit('chat_message', {
      ...systemMessage,
      timestamp: new Date().toISOString(),
    });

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

    socket.emit('chat_message', {
      chatId: suggestTicket.chat_id,
      ticketId: suggestTicket.ticket_id,
      senderType: suggestTicket.sender_type,
      content: suggestTicket.content,
      senderId: suggestTicket.sender_id,
      timestamp: new Date().toISOString(),
    });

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
    socket.emit('chat_history', chatMsgHistory);

    // System message about support joining
    const systemMessage = await model.addMessage({
      chatId: chat_id,
      content: 'Support representative has joined the chat',
      senderType: 'system',
    });

    // Broadcast system message
    io.to(`chat:${chatId}`).emit('chat_message', {
      ...systemMessage,
      timestamp: new Date().toISOString(),
    });

    // Update other support members
    const activeChats = await model.getActiveSupportChats();
    socket.broadcast.to('support').emit(
      'active_chats',
      activeChats.filter((c) => c.chat_id !== chat_id)
    );

    // Update chat status
    await model.updateChatStatus(chat_id, CHAT_STATUS.IN_PROGRESS);
  } catch (error) {
    throw new Error('Pick chat handler failed: ' + error.message);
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
    io.to(`chat:${chatId}`).emit('chat_message', {
      ...systemMessage,
      timestamp: new Date().toISOString(),
    });

    // Update chat status
    await model.updateChatStatus(chatId, CHAT_STATUS.CLOSED);

    // Notify all participants
    io.to(`chat:${chatId}`).emit('chat_closed', { chatId });

    // Update support's active chats list
    const activeChats = await model.getActiveSupportChats();
    io.to('support').emit('active_chats', activeChats);
  } catch (error) {
    throw new Error('Close chat handler failed: ' + error.message);
  }
}

async function handleDisconnection(io, socket) {}

module.exports = {
  handleConnection,
  handleMessage,
  handlePickChat,
  handleChatClosed,
  handleDisconnection,
};
