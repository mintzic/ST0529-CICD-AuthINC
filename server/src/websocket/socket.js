require('dotenv').config();
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const checkUserP = require('../lib/check_user_permission');

function main(server) {
  console.log('Socket server started');

  const io = new Server(server, {
    cors: {
      origin: [process.env.LOCAL_FRONTEND_URL, process.env.RENDER_FRONTEND_URL, process.env.CUSTOM_DOMAIN_FRONTEND_URL],
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  const { InMemorySessionStore } = require('./sessionStore');
  const { InMemoryMessageStore } = require('./messageStore');

  const sessionStore = new InMemorySessionStore();
  const messageStore = new InMemoryMessageStore();

  // MiddleWare
  io.use(async (socket, next) => {
    try {
      const sessionId = socket.handshake.auth.sessionId;
      const token = socket.handshake.auth.token;

      // Check for existing session
      if (sessionId) {
        const session = sessionStore.findSession(sessionId);
        if (session) {
          socket.sessionId = sessionId;
          socket.userId = session.userId;
          socket.siteId = session.siteId;
          return next();
        }
      }

      // Handle token if provided
      if (token) {
        try {
          const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET_KEY);
          socket.userId = decoded.user_id;
          socket.siteId = decoded.site_id;
          socket.userType = checkUserP(decoded.user_id, decoded.site_id, [], ['superadmin', 'admin'], 'ANY')
            ? 'support'
            : 'user';
        } catch (error) {
          console.error('Token verification failed:', error.message);
          // Continue with socket.id if token is invalid
          socket.userId = socket.id;
          socket.userType = 'guest';
        }
      } else {
        // Use socket.id for guest users
        socket.userId = socket.id;
        socket.userType = 'guest';
      }

      // Generate sessionId if not existing
      socket.sessionId = socket.sessionId || socket.id;

      next();
    } catch (error) {
      console.error('Error in socket middleware', error);
      next(new Error('Connection error'));
    }
  });

  io.on('connection', async (socket) => {
    // persist session
    sessionStore.saveSession(socket.sessionId, {
      userId: socket.userId,
      siteId: socket.siteId,
      userType: socket.userType,
      connected: true,
    });

    // emit session details
    socket.emit('session', {
      sessionId: socket.sessionId,
      userId: socket.userId,
      siteId: socket.siteId,
      userType: socket.userType,
    });

    // join the "userId" room
    socket.join(socket.userId);

    // Fetch existing users
    const sessions = sessionStore.findAllSessions();
    const users = sessions.map((session) => ({
      userId: session.userId,
      siteId: session.siteId,
      userType: session.userType,
      connected: session.connected,
      messages: messageStore.findMessagesForUser(session.userId) || [],
    }));

    // emit users to the current socket
    socket.emit('users', users);

    // notify existing users
    socket.broadcast.emit('user connected', {
      userId: socket.userId,
      siteId: socket.siteId,
      userType: socket.userType,
      connected: true,
      messages: [],
    });

    // forward the private message to the right recipient
    socket.on('private message', ({ content, to }) => {
      const message = {
        content,
        from: socket.userId,
        to,
      };

      socket.to(to).to(socket.userId).emit('private message', message);
      messageStore.saveMessage(message);
    });

    // Notify users upon disconnection
    socket.on('disconnect', async () => {
      const matchingSockets = await io.in(socket.userId).fetchSockets();
      const isDisconnected = matchingSockets.length === 0;
      if (isDisconnected) {
        socket.broadcast.emit('user disconnected', socket.userId);
        sessionStore.saveSession(socket.sessionId, {
          userId: socket.userId,
          siteId: socket.siteId,
          userType: socket.userType,
          connected: false,
        });
      }
    });
  });
}

module.exports = main;
