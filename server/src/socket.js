require('dotenv').config();
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const chatController = require('./controllers/chatController');
const ticketController = require('./controllers/ticketController');
const checkUserP = require('./lib/check_user_permission');
const { SOCKET_EVENTS } = require('./lib/ws_events');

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
  io.on(SOCKET_EVENTS.CONNECT, async (socket) => {
    console.log(`Client connected: ${socket.userId}, User Type: ${socket.userType}`);

    try {
      // Initial setup based on user type
      await chatController.handleConnection(io, socket);

      // Handle chat messages
      socket.on(SOCKET_EVENTS.CHAT_MESSAGE, async (message) => {
        try {
          await chatController.handleMessage(io, socket, message);
        } catch (error) {
          console.error('Chat message error:', error);
          socket.emit(SOCKET_EVENTS.ERROR, {
            message: 'Error sending message',
          });
        }
      });

      // Handle support picking up chat (for support agents)
      socket.on(SOCKET_EVENTS.PICK_CHAT, async (chatId) => {
        try {
          await chatController.handlePickChat(io, socket, chatId);
        } catch (error) {
          console.error('Pick chat error:', error);
          socket.emit(SOCKET_EVENTS.ERROR, {
            message: 'Error picking chat',
          });
        }
      });

      // Handle chat history (support)
      socket.on(SOCKET_EVENTS.CHAT_HISTORY, async (chatId) => {
        try {
          await chatController.handleChatHistory(io, socket, chatId);
        } catch (error) {
          console.error('Chat history error:', error);
          socket.emit(SOCKET_EVENTS.ERROR, {
            message: 'Error getting chat history',
          });
        }
      });

      socket.on(SOCKET_EVENTS.CREATE_TICKET, async (ticketData) => {
        try {
          const ticket = await ticketController.handleTicketCreation(io, socket, ticketData);
          socket.emit(SOCKET_EVENTS.TICKET_CREATED, ticket);
        } catch (error) {
          console.error('Create ticket error:', error);
          socket.emit(SOCKET_EVENTS.ERROR, {
            message: 'Error creating ticket',
          });
        }
      });

      socket.on(SOCKET_EVENTS.UPDATE_TICKET, async ({ ticketId, status }) => {
        try {
          const ticket = await ticketController.handleTicketStatusUpdate(io, socket, { ticketId, status });
          io.to('support').emit(SOCKET_EVENTS.TICKET_UPDATED, ticket);
        } catch (error) {
          console.error('Update ticket error:', error);
          socket.emit(SOCKET_EVENTS.ERROR, {
            message: 'Error updating ticket',
          });
        }
      });

      socket.on(SOCKET_EVENTS.ASSIGN_TICKET, async ({ ticketId, agentId }) => {
        try {
          const ticket = await ticketController.handleTicketAssignment(io, socket, { ticketId, agentId });
          io.to('support').emit(SOCKET_EVENTS.TICKET_ASSIGNED, ticket);
        } catch (error) {
          console.error('Assign ticket error:', error);
          socket.emit(SOCKET_EVENTS.ERROR, {
            message: 'Error assigning ticket',
          });
        }
      });

      // Handle chat closing
      socket.on(SOCKET_EVENTS.CHAT_CLOSED, async (chatId) => {
        try {
          await chatController.handleChatClosed(io, socket, chatId);
        } catch (error) {
          console.error('Close chat error:', error);
          socket.emit(SOCKET_EVENTS.ERROR, {
            message: 'Error closing chat',
          });
        }
      });

      // Handle disconnection
      socket.on(SOCKET_EVENTS.DISCONNECT, async () => {
        try {
          console.log(`Client disconnected: ${socket.userId}`);
          await chatController.handleDisconnection(io, socket);
        } catch (error) {
          console.error('Disconnection error:', error);
        }
      });

    } catch (error) {
      console.error('Connection handler error:', error);
      socket.emit(SOCKET_EVENTS.ERROR, {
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
