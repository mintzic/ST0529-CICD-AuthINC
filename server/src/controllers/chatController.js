const model = require('../models/chatModel');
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
      const chat = await model.CreateChat(socket.userId, socket.siteId, socket.id);

      // Join chat room
      socket.join(`chat:${chat.chat_id}`);

      // Send welcome message
      const welcomeMsg = await model.addMessage({
        chatId: chat.chat_id,
        content: 'Welcome! How can I assist you today?',
        senderType: 'bot',
        socketId: socket.id
      });

      socket.emit('chat_message', {
        ...welcomeMsg,
        timestamp: new Date().toISOString(),
      });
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

    // Save message
    const savedMessage = await model.addMessage({
      chatId: message.chatId,
      content: message.content,
      senderType: socket.userType,
      senderId: socket.userId,
    });

    const chat = await model.getChatById(message.chatId);

    // Prepare message payload
    const messagePayload = {
      ...savedMessage,
      timestamp: new Date().toISOString(),
    };

    // If chat has support assigned
    if (chat.support_id) {
      // Broadcast to everyone in the chat room
      io.to(`chat:${message.chatId}`).emit('chat_message', messagePayload);
      return;
    }

    // If no support, check FAQs
    const faqMatches = await model.findMatchingFAQs(socket.siteId, message.content);

    if (faqMatches.matches.length > 0) {
      let content = faqMatches.matches.length > 1 ? "I found multiple answers that might help:\n\n" : "Here is a solution\n\n";
        
      content += faqMatches.matches
        .map((match, index) => `${index + 1}. ${match.answer}`)
        .join('\n\n');
    
      const botMessage = await model.addMessage({
        chatId: message.chatId,
        content: content,
        senderType: 'bot',
      });

      socket.emit('chat_message', {
        ...botMessage,
        timestamp: new Date().toISOString(),
      });
    } else {
      // Update chat status
      await model.updateChatStatus(message.chatId, CHAT_STATUS.PENDING_SUPPORT);

      // Send waiting message
      const systemMessage = await model.addMessage({
        chatId: message.chatId,
        content: "I'll connect you with a support representative. Please wait...",
        senderType: 'system',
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
    }
  } catch (error) {
    throw new Error('Message handler failed: ' + error.message);
  }
}

async function handlePickChat(io, socket, chatId) {
  try {
    const chat = await model.getChatById(chatId);

    if (!chat || chat.support_id) {
      throw new Error(chat.support_id ? 'Chat already picked by another support member' : 'Invalid chat ID');
    }

    // Assign support to chat
    await model.assignSupportToChat(chatId, socket.userId);

    // Join chat room
    socket.join(`chat:${chatId}`);

    // Get chat history
    const chatHistory = await model.getChatHistory(chatId);
    socket.emit('chat_history', chatHistory);

    // System message about support joining
    const systemMessage = await model.addMessage({
      chatId: chatId,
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
      activeChats.filter((c) => c.chat_id !== chatId)
    );

    // Update chat status
    await model.updateChatStatus(chatId, CHAT_STATUS.IN_PROGRESS);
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
