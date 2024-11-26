const model = require('../models/chatModel');
const { socket_rooms, socket_events } = require('../lib/ws_events');
const { messagePlaceholder, chatPlaceholder } = require('../lib/ws_helpers');

module.exports.handleConnection = async (io, socket) => {
  try {
    console.log(`User connected: `, socket.userType, socket.userId);

    if (socket.userType === socket_rooms.support) {
      socket.join(socket_rooms.support);
      socket.join(`${socket_rooms.support}:${socket.userId}`);

      if (socket.type === 'chatbot') {
        await supportChatInit(io, socket);
      }
    } else {
      // Find or create chat for user
      const userId = !isNaN() ? socket.userId : null;
      const socketId = typeof socket.userId === 'string' ? socket.userId : null;

      if (socket.type === 'chatbot') {
        await clientChatInit(io, socket, userId, socketId);
      }
    }
  } catch (error) {
    console.error('Chat connect error:', error);
    socket.emit(socket_events.error, {
      message: 'Error handle connection',
    });
  }
};

async function supportChatInit(io, socket) {
  const activeChats = await model.getActiveSupportChats(parseInt(socket.userId));
  socket.emit(
    socket_events.active_chats,
    activeChats.map((c) => chatPlaceholder(c))
  );
}

async function clientChatInit(io, socket, userId, socketId) {
  const chat = await model.createChat(userId, socket.siteId, socketId);

  // Join chat room
  socket.join(`${socket_rooms.user}:${chat.chat_id}`);

  // Send welcome message
  const welcomeMsg = await model.addMessage({
    chatId: chat.chat_id,
    content: 'Welcome! How can I assist you today?',
    senderType: 'bot',
  });

  socket.emit('chat_message', messagePlaceholder(welcomeMsg));

  // Send active chats list to support room
  const activeChats = await model.getActiveSupportChats();
  io.to(socket_rooms.support).emit(
    socket_events.active_chats,
    activeChats.map((c) => chatPlaceholder(c))
  );
}
