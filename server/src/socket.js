require('dotenv').config();
const { Server } = require('socket.io');
const ticketHandler = require('./handlers/ticketHandlers');
const chatHandler = require('./handlers/chatHandlers');
const middleware = require('./middleware/socketMiddleware');
const { socket_events } = require('./lib/ws_events');

function main(server) {
  console.log('Socket server started');

  const io = new Server(server, {
    maxHttpBufferSize: 1e8, // 100MB
    cors: {
      origin: [process.env.LOCAL_FRONTEND_URL, process.env.RENDER_FRONTEND_URL, process.env.CONSOLE_FRONTEND_URL],
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  const chatNamespace = io.of('/chat');
  const ticketNamespace = io.of('/tk');

  // Authentication Middleware
  chatNamespace.use(middleware.authMiddleware);
  ticketNamespace.use(middleware.authMiddleware);

  // Chat Namespace Handlers
  chatNamespace.on(socket_events.connect, async (socket) => {
    console.log(`Chat client connected: ${socket.userId}, User Type: ${socket.userType}`);

    try {
      await chatHandler.handleConnection(chatNamespace, socket);

      socket.on(
        socket_events.chat_message,
        async (message) => await chatHandler.handleMessage(chatNamespace, socket, message)
      );

      socket.on(
        socket_events.pick_chat,
        async (chatId) => await chatHandler.handlePickChat(chatNamespace, socket, chatId)
      );

      socket.on(
        socket_events.create_ticket,
        async (ticketData) => await chatHandler.handleNewTicket(chatNamespace, socket, ticketData)
      );

      socket.on(
        socket_events.chat_history,
        async (chatId) => await chatHandler.handleChatHistory(chatNamespace, socket, chatId)
      );

      socket.on(
        socket_events.chat_closed,
        async (chatId) => await chatHandler.handleChatClosed(chatNamespace, socket, chatId)
      );

      socket.on(
        socket_events.chat_disconnect,
        async () => await chatHandler.handleDisconnection(chatNamespace, socket)
      );
    } catch (error) {
      console.error('Chat connection handler error:', error);
      socket.emit(socket_events.error, { message: 'Chat connection failed' });
    }
  });

  ticketNamespace.on(socket_events.connect, async (socket) => {
    console.log(`Ticket client connected: ${socket.userId}, User Type: ${socket.userType}`);

    try {
      await ticketHandler.handleConnection(ticketNamespace, socket);

      socket.on(
        socket_events.ticket_message,
        async (message) => await ticketHandler.handleTicketMessage(ticketNamespace, socket, message)
      );

      socket.on(
        socket_events.file_upload,
        async (fileData) => await ticketHandler.handleTicketAttachment(ticketNamespace, socket, fileData)
      );

      socket.on(
        socket_events.ticket_history,
        async (ticketId) => await ticketHandler.handleTicketHistory(ticketNamespace, socket, ticketId)
      );

      socket.on(
        socket_events.select_ticket,
        async (ticketId) => await ticketHandler.handleSelectTicket(ticketNamespace, socket, ticketId)
      );

      socket.on(
        socket_events.assign_ticket,
        async (ticketId) => await ticketHandler.handleAssignTicket(ticketNamespace, socket, ticketId)
      );

      socket.on(
        socket_events.new_ticket,
        async (ticketData) => await ticketHandler.handleNewTicket(ticketNamespace, socket, ticketData)
      );

      socket.on(
        socket_events.ticket_closed,
        async (ticketId) => await ticketHandler.handleTicketClosed(ticketNamespace, socket, ticketId)
      );

      socket.on(
        socket_events.ticket_disconnect,
        async () => await ticketHandler.handleTicketDisconnection(ticketNamespace, socket)
      );
    } catch (error) {
      console.error('Ticket connection handler error:', error);
      socket.emit(socket_events.error, { message: 'Ticket connection failed' });
    }
  });

  // Error handler
  io.engine.on('connection_error', (err) => {
    console.error('Connection error:', {
      code: err.code,
      message: err.message,
      context: err.context,
    });
  });

  return io;
}

module.exports = main;
