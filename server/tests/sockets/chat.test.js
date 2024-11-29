// tests/sockets/chat.test.js
require('dotenv').config();
const { describe, beforeEach, afterEach, test, expect } = require('@jest/globals');
const jwt = require('jsonwebtoken');
const { createServer } = require('http');
const { Server } = require('socket.io');
const Client = require('socket.io-client');
const { socket_events, chat_status, socket_rooms } = require('../../src/lib/ws_events');
const model = require('../../src/models/chatModel');

describe('Chat Socket Tests', () => {
  let io, serverSocket, clientSocket, guestSocket, supportSocket, httpServer;
  let clientChatId, guestChatId;

  beforeEach((done) => {
    httpServer = createServer();

    io = new Server(httpServer, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST'],
        credentials: true,
      },
      transports: ['websocket'],
      pingTimeout: 10000,
      pingInterval: 5000,
    });

    const chatNamespace = io.of('/chat');

    chatNamespace.use((socket, next) => {
      console.log('Auth middleware called for socket:', socket.id);
      const token = socket.handshake.auth.token;

      if (!token) {
        console.log('No token provided, allowing as guest');
        socket.userType = 'guest';
        return next();
      }

      try {
        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET_KEY);
        console.log('Token decoded:', decoded);
        socket.userId = decoded.user_id;
        socket.userType = decoded.user_id === 1 ? 'support' : 'user';
        next();
      } catch (err) {
        console.error('Token verification failed:', err);
        next(new Error('Authentication failed'));
      }
    });

    httpServer.listen(() => {
      const port = httpServer.address().port;
      console.log('Test server listening on port:', port);
      const socketUrl = `http://localhost:${port}`;

      const clientToken = jwt.sign({ user_id: 5 }, process.env.JWT_ACCESS_SECRET_KEY);
      const supportToken = jwt.sign({ user_id: 1 }, process.env.JWT_ACCESS_SECRET_KEY);

      guestSocket = new Client(`${socketUrl}/chat`, {
        transports: ['websocket'],
        forceNew: true,
        reconnection: false,
        timeout: 10000,
      });

      clientSocket = new Client(`${socketUrl}/chat`, {
        transports: ['websocket'],
        forceNew: true,
        reconnection: false,
        timeout: 10000,
        auth: { token: clientToken },
      });

      supportSocket = new Client(`${socketUrl}/chat`, {
        transports: ['websocket'],
        forceNew: true,
        reconnection: false,
        timeout: 10000,
        auth: { token: supportToken },
      });

      let connected = { guest: false, client: false, support: false };

      // error logging
      guestSocket.on('connect', () => {
        console.log('Guest socket connected');
        connected.guest = true;
        checkAllConnected();
      });

      clientSocket.on('connect', () => {
        console.log('Client socket connected');
        connected.client = true;
        checkAllConnected();
      });

      supportSocket.on('connect', () => {
        console.log('Support socket connected');
        connected.support = true;
        checkAllConnected();
      });

      chatNamespace.on('connection', (socket) => {
        console.log('Server received connection:', socket.id, 'UserType:', socket.userType);
        serverSocket = socket;
      });

      function checkAllConnected() {
        console.log('Connection status:', connected);
        if (connected.guest && connected.client && connected.support) {
          console.log('All sockets connected successfully');
          done();
        }
      }

      setTimeout(() => {
        console.log('Final connection status:', connected);
        if (!connected.guest || !connected.client || !connected.support) {
          const error = new Error('Connection timeout - not all sockets connected');
          console.error(error.message, connected);
          done(error);
        }
      }, 10000); 
    });
  });

  afterEach((done) => {
    console.log('Starting cleanup...');

    const cleanup = async () => {
      if (guestSocket?.connected) {
        console.log('Disconnecting guest socket');
        guestSocket.disconnect();
      }
      if (clientSocket?.connected) {
        console.log('Disconnecting client socket');
        clientSocket.disconnect();
      }
      if (supportSocket?.connected) {
        console.log('Disconnecting support socket');
        supportSocket.disconnect();
      }

      try {
        if (clientChatId) {
          console.log('Cleaning up client chat:', clientChatId);
          await model.deleteChat(clientChatId);
        }
        if (guestChatId) {
          console.log('Cleaning up guest chat:', guestChatId);
          await model.deleteChat(guestChatId);
        }
      } catch (error) {
        console.error('Database cleanup error:', error);
      }

      try {
        await new Promise((resolve) => {
          httpServer.close(() => {
            console.log('HTTP server closed');
            io.close();
            console.log('Socket.IO server closed');
            resolve();
          });
        });
        console.log('Cleanup completed successfully');
        done();
      } catch (error) {
        console.error('Server cleanup error:', error);
        done(error);
      }
    };

    cleanup().catch((error) => {
      console.error('Cleanup failed:', error);
      done(error);
    });
  });

  test('should establish initial connections', (done) => {
    expect(guestSocket.connected).toBe(true);
    expect(clientSocket.connected).toBe(true);
    expect(supportSocket.connected).toBe(true);
    done();
  });

  test('should handle client connection and welcome message', (done) => {
    let messagesReceived = 0;
    const expectedMessages = 2;

    guestSocket.on(socket_events.chat_message, (msg) => {
      expect(msg.content).toBe('Welcome! How can I assist you today?');
      expect(msg.senderType).toBe('bot');
      guestChatId = msg.chatId;
      messagesReceived++;
      if (messagesReceived === expectedMessages) done();
    });

    // Client listener
    clientSocket.on(socket_events.chat_message, (msg) => {
      expect(msg.content).toBe('Welcome! How can I assist you today?');
      expect(msg.senderType).toBe('bot');
      clientChatId = msg.chatId;
      messagesReceived++;
      if (messagesReceived === expectedMessages) done();
    });
  });

  test('should create different chat IDs for guest and client', () => {
    expect(guestChatId).not.toBe(clientChatId);
  });

  test('should handle guest message', (done) => {
    const testMessage = {
      content: 'Guest message',
      chatId: guestChatId,
    };

    guestSocket.on(socket_events.chat_message, (msg) => {
      expect(msg.content).toBe(testMessage.content);
      expect(msg.chatId).toBe(guestChatId);
      expect(msg.senderType).toBe('guest');
      done();
    });

    guestSocket.emit(socket_events.chat_message, testMessage);
  });

  test('should handle client message', (done) => {
    const testMessage = {
      content: 'Client message',
      chatId: clientChatId,
    };

    clientSocket.on(socket_events.chat_message, (msg) => {
      expect(msg.content).toBe(testMessage.content);
      expect(msg.chatId).toBe(clientChatId);
      expect(msg.senderType).toBe('user');
      done();
    });

    clientSocket.emit(socket_events.chat_message, testMessage);
  });

  test('should receive system message on support joined', async () => {
    // First ensure we have chat sessions initialized
    const guestChatPromise = new Promise((resolve) => {
      guestSocket.once(socket_events.chat_message, (msg) => {
        if (msg.senderType === 'bot' && msg.content.includes('Welcome')) {
          guestChatId = msg.chatId;
          resolve();
        }
      });
    });
  
    const clientChatPromise = new Promise((resolve) => {
      clientSocket.once(socket_events.chat_message, (msg) => {
        if (msg.senderType === 'bot' && msg.content.includes('Welcome')) {
          clientChatId = msg.chatId;
          resolve();
        }
      });
    });
  
    // Wait for both chats to be initialized
    await Promise.all([guestChatPromise, clientChatPromise]);
  
    // Now test the support join messages
    const supportJoinPromise = new Promise((resolve) => {
      let messagesReceived = {
        guest: false,
        client: false
      };
  
      const checkDone = () => {
        if (messagesReceived.guest && messagesReceived.client) {
          resolve();
        }
      };
  
      guestSocket.once(socket_events.chat_message, (msg) => {
        expect(msg.chatId).toBe(guestChatId);
        expect(msg.senderType).toBe('system');
        expect(msg.content).toBe('Support representative has joined the chat');
        messagesReceived.guest = true;
        checkDone();
      });
  
      clientSocket.once(socket_events.chat_message, (msg) => {
        expect(msg.chatId).toBe(clientChatId);
        expect(msg.senderType).toBe('system');
        expect(msg.content).toBe('Support representative has joined the chat');
        messagesReceived.client = true;
        checkDone();
      });
  
      // Support joins the chats
      supportSocket.emit(socket_events.pick_chat, guestChatId);
      supportSocket.emit(socket_events.pick_chat, clientChatId);
    });
  
    // Wait for the support join messages with a timeout
    await expect(Promise.race([
      supportJoinPromise,
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Timeout waiting for support join messages')), 5000)
      )
    ])).resolves.toBeUndefined();
  }, 10000);

  test('should create different chat IDs for guest and client', async () => {
    // Wait for guest chat initialization
    const guestChatPromise = new Promise((resolve) => {
      guestSocket.once(socket_events.chat_message, (msg) => {
        if (msg.senderType === 'bot' && msg.content.includes('Welcome')) {
          guestChatId = msg.chatId;
          resolve();
        }
      });
    });
  
    // Wait for client chat initialization
    const clientChatPromise = new Promise((resolve) => {
      clientSocket.once(socket_events.chat_message, (msg) => {
        if (msg.senderType === 'bot' && msg.content.includes('Welcome')) {
          clientChatId = msg.chatId;
          resolve();
        }
      });
    });
  
    // Wait for both chats to be initialized
    await Promise.all([guestChatPromise, clientChatPromise]);
  
    // Now verify the chat IDs are different
    expect(guestChatId).toBeDefined();
    expect(clientChatId).toBeDefined();
    expect(guestChatId).not.toBe(clientChatId);
  }, 10000);
  
  test('should keep guest and client messages separate', async () => {
    // First ensure we have chat sessions initialized
    if (!guestChatId || !clientChatId) {
      const initPromises = [];
      
      if (!guestChatId) {
        initPromises.push(
          new Promise((resolve) => {
            guestSocket.once(socket_events.chat_message, (msg) => {
              if (msg.senderType === 'bot' && msg.content.includes('Welcome')) {
                guestChatId = msg.chatId;
                resolve();
              }
            });
          })
        );
      }
      
      if (!clientChatId) {
        initPromises.push(
          new Promise((resolve) => {
            clientSocket.once(socket_events.chat_message, (msg) => {
              if (msg.senderType === 'bot' && msg.content.includes('Welcome')) {
                clientChatId = msg.chatId;
                resolve();
              }
            });
          })
        );
      }
  
      await Promise.all(initPromises);
    }
  
    // Now test message separation
    const messagesPromise = new Promise((resolve) => {
      const messagesReceived = {
        guest: false,
        client: false
      };
  
      const checkDone = () => {
        if (messagesReceived.guest && messagesReceived.client) {
          resolve();
        }
      };
  
      // Guest listener
      guestSocket.once(socket_events.chat_message, (msg) => {
        expect(msg.chatId).toBe(guestChatId);
        expect(msg.content).toBe('Guest message');
        messagesReceived.guest = true;
        checkDone();
      });
  
      // Client listener
      clientSocket.once(socket_events.chat_message, (msg) => {
        expect(msg.chatId).toBe(clientChatId);
        expect(msg.content).toBe('Client message');
        messagesReceived.client = true;
        checkDone();
      });
  
      // Send messages
      io.to(`${socket_rooms.chat}:${guestChatId}`).emit(socket_events.chat_message, {
        content: 'Guest message',
        chatId: guestChatId,
        senderType: 'system'
      });
  
      io.to(`${socket_rooms.chat}:${clientChatId}`).emit(socket_events.chat_message, {
        content: 'Client message',
        chatId: clientChatId,
        senderType: 'system'
      });
    });
  
    // Wait for messages with timeout
    await expect(Promise.race([
      messagesPromise,
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Timeout waiting for messages')), 5000)
      )
    ])).resolves.toBeUndefined();
  }, 10000);

  test('should handle FAQ triggered message', (done) => {
    const testMessage = {
      content: 'How do I reset password?',
      chatId: chatId,
    };

    let messageCount = 0;
    clientSocket.on(socket_events.chat_message, (msg) => {
      messageCount++;
      if (messageCount === 1) {
        expect(msg.content).toContain('I found this answer that might help');
        done();
      }
    });

    serverSocket.emit(socket_events.chat_message, testMessage);
  });

  test('should handle ticket creation intent', (done) => {
    const testMessage = {
      content: 'create ticket',
      chatId: chatId,
    };

    clientSocket.on(socket_events.chat_message, (msg) => {
      expect(msg.content).toContain('Would you like to create a support ticket?');
      done();
    });

    serverSocket.emit(socket_events.chat_message, testMessage);
  });

  // Testing handlePickChat
  test('should handle support picking up chat', (done) => {
    const chatId = chatId;

    supportSocket.on(socket_events.chat_history, (history) => {
      expect(Array.isArray(history)).toBe(true);
      done();
    });

    supportSocket.emit(socket_events.pick_chat, chatId);
  });

  // Testing handleChatHistory
  test('should retrieve chat history', (done) => {
    const chatId = chatId;

    clientSocket.on(socket_events.chat_history, (history) => {
      expect(Array.isArray(history)).toBe(true);
      done();
    });

    serverSocket.emit(socket_events.chat_history, chatId);
  });

  // Testing handleDisconnection
  test('should handle guest and client disconnections', (done) => {
    let disconnectCount = 0;
    const expectedDisconnects = 2;

    guestSocket.on('disconnect', () => {
      disconnectCount++;
      if (disconnectCount === expectedDisconnects) done();
    });

    clientSocket.on('disconnect', () => {
      disconnectCount++;
      if (disconnectCount === expectedDisconnects) done();
    });

    guestSocket.disconnect();
    clientSocket.disconnect();
  });

  test('should handle support disconnection', (done) => {
    supportSocket.on('disconnect', () => {
      expect(supportSocket.connected).toBe(false);
      done();
    });

    supportSocket.disconnect();
  });

  // Testing room functionality
  test('should handle room broadcasts', (done) => {
    const room = `${socket_rooms.chat}:chatId`;
    serverSocket.join(room);

    const client2 = new Client(`http://localhost:${httpServer.address().port}`, {
      transports: ['websocket'],
    });

    client2.on('connect', () => {
      client2.emit('join', room);

      client2.on(socket_events.chat_message, (msg) => {
        expect(msg.content).toBe('Room message');
        client2.close();
        done();
      });

      io.to(room).emit(socket_events.chat_message, {
        content: 'Room message',
        chatId: chatId,
      });
    });
  });

  // Testing support notifications
  test('should notify support about new chat', (done) => {
    supportSocket.join(socket_rooms.support);

    supportSocket.on(socket_events.new_chat, (data) => {
      expect(data.chatId).toBeDefined();
      expect(data.userId).toBeDefined();
      expect(data.lastMessage).toBeDefined();
      done();
    });

    serverSocket.emit(socket_events.chat_message, {
      content: 'Need help',
      chatId: chatId,
    });
  });

  // Testing error handling
  test('should handle invalid message format', (done) => {
    clientSocket.on(socket_events.error, (error) => {
      expect(error.message).toBe('Error sending message');
      done();
    });

    serverSocket.emit(socket_events.chat_message, {});
  });
});
