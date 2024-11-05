const chatModel = require('../models/chatModel');
const { ChatService, FAQService, StatusService } = require('../services');

class Chat {
  constructor() {
    this.chatService = new ChatService();
    this.faqService = new FAQService();
    this.statusService = new StatusService();
  }

  // WebSocket event handlers
  async handleConnection(socket) {
    try {
      if (socket.userType === 'support') {
        await this.#handleSupportConnection(socket);
      } else {
        this.#handleClientConnection(socket);
      }
    } catch (error) {
      console.error('Connection handler error:', error);
      socket.emit('error', { message: 'Failed to establish connection' });
    }
  }

  async handleMessage(socket, message) {
    try {
      // Save the message
      const savedMessage = await this.chatService.addMessage({
        chatId: message.chatId,
        content: message.content,
        senderType: socket.userType,
        senderId: socket.userId,
      });

      // If chat is already with support, just forward the message
      const chat = await this.chatService.getChatById(message.chatId);
      if (chat.support_id) {
        this.#forwardMessageToSupport(chat, savedMessage);
        return;
      }

      // Try to match with FAQ
      const faqMatch = await this.faqService.findMatchingFAQs(socket.siteId, message.content);

      if (faqMatch.length > 0) {
        // Bot can answer
        await this.chatService.addMessage({
          chatId: message.chatId,
          content: faqMatch[0].answer,
          senderType: 'bot',
        });

        socket.emit('message', {
          type: 'bot',
          content: faqMatch[0].answer,
        });
      } else {
        // No FAQ match, suggest support
        const pendingStatusId = await this.statusService.getStatusIdByName('CHAT_PENDING_SUPPORT');
        await this.chatService.updateChatStatus(message.chatId, pendingStatusId);

        socket.emit('message', {
          type: 'bot',
          content:
            "I couldn't find a specific answer to your question. Would you like to speak with a support representative or create a support ticket?",
        });

        // Notify support about new chat
        socket.to('support').emit('new_chat', {
          chatId: message.chatId,
          userId: socket.userId,
          lastMessage: message.content,
        });
      }
    } catch (error) {
      console.error('Message handler error:', error);
      socket.emit('error', { message: 'Failed to process message' });
    }
  }

  async #handleSupportConnection(socket) {
    // Join support room
    socket.join('support');

    // Get active chats needing support
    const activeChats = await this.chatService.getActiveSupportChats();
    socket.emit('active_chats', activeChats);
  }

  async #handleClientConnection(socket) {
    // Create or retrieve existing chat
    const chat = await this.chatService.findOrCreateChat(socket.userId, socket.siteId);

    // Join private chat room
    socket.join(`chat:${chat.chat_id}`);

    // Send welcome message
    socket.emit('message', {
      type: 'bot',
      content: 'Welcome! How can I assist you today?',
    });

    return chat;
  }

  #forwardMessageToSupport(chat, message) {
    this.io.to(`support:${chat.support_id}`).emit('message', {
      chatId: chat.chat_id,
      ...message,
    });
  }
}

const getChatById = async (req, res) => {
  try {
    const { chatId } = req.params;
    const chat = await chatModel.findById(chatId);
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    res.json(chat);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch chat by id', details: error });
  }
};

const getChatByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const chat = await chatModel.findByUserId(userId);
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    res.json(chat);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch chat by userId', details: error });
  }
};

const getActiveChats = async (req, res) => {
  try {
    const activeChats = await chatModel.findActiveChats();
    res.json(activeChats);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch active chats', details: error });
  }
};

const getMessagesByChatId = async (req, res) => {
  try {
    const { chatId } = req.params;
    const messages = await chatModel.findMessagesByChatId(chatId);
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch messages by chatId', details: error });
  }
};

module.exports = {
  Chat,
  getChatById,
  getChatByUserId,
  getActiveChats,
  getMessagesByChatId,
};
