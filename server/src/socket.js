require('dotenv').config();
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const chatController = require('./controllers/chatController');
const ticketHandler = require('./handlers/ticketHandlers');
const chatHandler = require('./handlers/chatHandlers');
const checkUserP = require('./lib/check_user_permission');
const { socket_events } = require('./lib/ws_events');

function main(server) {
  console.log('Socket server started');

  const io = new Server(server, {
    cors: {
      origin: [process.env.LOCAL_FRONTEND_URL, process.env.RENDER_FRONTEND_URL, process.env.CUSTOM_DOMAIN_FRONTEND_URL],
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  // Authentication Middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers?.token;

      if (!token) {
        // Set as guest user
        socket.userId = socket.id;
        socket.userType = 'guest';
        return next();
      }

      try {
        // Verify JWT token
        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET_KEY);
        socket.userId = parseInt(decoded.user_id);
        socket.siteId = parseInt(decoded.site_id);

        // Check user permissions and set user type
        // socket.userType = checkUserP(socket.userId, socket.siteId, [], ['superadmin', 'admin'], 'ANY')
        //   ? 'support'
        //   : 'user';

        socket.userType = socket.userId === 1 ? 'support' : 'user';
      } catch (error) {
        console.error('Token verification failed:', error.message);
        socket.userId = socket.id;
        socket.userType = 'guest';
      }

      next();
    } catch (error) {
      console.error('Error in socket middleware:', error);
      next(new Error('Authentication failed'));
    }
  });

  // Connection handler
  io.on(socket_events.connect, async (socket) => {
    console.log(`Client connected: ${socket.userId}, User Type: ${socket.userType}`);

    try {
      // Initial setup based on user type
      socket.on(socket_events.init, async () => {
        await chatHandler.handleConnection(io, socket);
      });

      // Handle chat messages
      socket.on(socket_events.chat_message, async (message) => await chatHandler.handleMessage(io, socket, message));

      // Handle support picking up chat (for support agents)
      socket.on(socket_events.pick_chat, async (chatId) => await chatHandler.handlePickChat(io, socket, chatId));

      // Handle chat history (support)
      socket.on(socket_events.chat_history, async (chatId) => await chatHandler.handleChatHistory(io, socket, chatId));

      // Handle chat closing
      socket.on(socket_events.chat_closed, async (chatId) => await chatHandler.handleChatClosed(io, socket, chatId));

      socket.on(socket_events.chat_disconnect, async () => await chatHandler.handleDisconnection(io, socket));
    } catch (error) {
      console.error('Connection handler error:', error);
      socket.emit(socket_events.error, {
        message: 'Connection failed',
      });
    }
  });

  // ticket connection handler 
  io.on(socket_events.ticket_connect, async (socket) => {
    console.log(`Client connected: ${socket.userId}, User Type: ${socket.userType}`);

    try { 
      // handle ticket connection
      await ticketHandler.handleTicketConnection(io, socket);

      // handle ticket messages 
      socket.on(socket_events.ticket_message, async (message) => await ticketHandler.handleTicketMessage(io, socket, message));

      // handle ticket history
      socket.on(socket_events.ticket_history, async (ticketId) => await ticketHandler.handleTicketHistory(io, socket, ticketId));

      // handle new ticket
      socket.on(socket_events.new_ticket, async (ticketData) => await ticketHandler.handleNewTicket(io, socket, ticketData));

      // handle ticket closed
      socket.on(socket_events.ticket_closed, async (ticketId) => await ticketHandler.handleTicketClosed(io, socket, ticketId));

      // handle ticket disconnect
      socket.on(socket_events.ticket_disconnect, async () => await ticketHandler.handleTicketDisconnection(io, socket));
    } catch (error) {
      console.error('Connection handler error:', error);
      socket.emit(socket_events.error, {
        message: 'Connection failed',
      });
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
