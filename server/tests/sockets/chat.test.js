// tests/sockets/chat.test.js
require('dotenv').config();
const { jest, describe, beforeEach, afterEach, test, expect } = require('@jest/globals');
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
    io = new Server(httpServer);

    httpServer.listen(() => {
      const port = httpServer.address().port;

      guestSocket = new Client(`http://localhost:${port}/chat`, {
        transports: ['websocket'],
      });

      clientSocket = new Client(`http://localhost:${port}/chat`, {
        transports: ['websocket'],
        auth: jwt.sign({ user_id: 5 }, process.env.JWT_ACCESS_SECRET_KEY),
      });

      supportSocket = new Client(`http://localhost:${port}/chat`, {
        transports: ['websocket'],
        auth: jwt.sign({ user_id: 1 }, process.env.JWT_ACCESS_SECRET_KEY),
      });

      let connectCount = 0;
      const onConnect = () => {
        connectCount++;
        if (connectCount === 3) done();
      };

      io.on('connection', (socket) => {
        serverSocket = socket;
      });

      guestSocket.on('connect', onConnect);
      clientSocket.on('connect', onConnect);
      supportSocket.on('connect', onConnect);
    });
  });

  afterEach(async () => {
    io.close();
    guestSocket.close();
    clientSocket.close();
    supportSocket.close();
    httpServer.close();

    try {
      if (clientChatId) {
        await model.deleteChat(clientChatId);
      }
      if (guestChatId) {
        await model.deleteChat(guestChatId);
      }
    } catch (error) {
      console.error('Error cleaning up chats:', error);
    }
  });

  // Testing handleConnection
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

  test('should received system message on support joined', (done) => {
    let messagesReceived = {
      guest: false,
      client: false,
    };

    // Guest listener
    guestSocket.on(socket_events.chat_message, (msg) => {
      expect(msg.chatId).toBe(guestChatId);
      expect(msg.senderType).toBe('system');
      expect(msg.content).toBe('Support representative has joined the chat');
      messagesReceived.guest = true;
      if (messagesReceived.guest && messagesReceived.client) done();
    });

    // Client listener
    clientSocket.on(socket_events.chat_message, (msg) => {
      expect(msg.chatId).toBe(clientChatId);
      expect(msg.senderType).toBe('system');
      expect(msg.content).toBe('Support representative has joined the chat');
      messagesReceived.client = true;
      if (messagesReceived.guest && messagesReceived.client) done();
    });

    serverSocket.emit(socket_events.pick_chat, guestChatId);
    serverSocket.emit(socket_events.pick_chat, clientChatId);
  });

  test('should keep guest and client messages separate', (done) => {
    let messagesReceived = {
      guest: false,
      client: false,
    };

    // Guest listener
    guestSocket.on(socket_events.chat_message, (msg) => {
      expect(msg.chatId).toBe(guestChatId);
      messagesReceived.guest = true;
      if (messagesReceived.guest && messagesReceived.client) done();
    });

    // Client listener
    clientSocket.on(socket_events.chat_message, (msg) => {
      expect(msg.chatId).toBe(clientChatId);
      messagesReceived.client = true;
      if (messagesReceived.guest && messagesReceived.client) done();
    });

    serverSocket.emit(socket_events.chat_message, {
      content: 'Guest message',
      chatId: guestChatId,
    });

    serverSocket.emit(socket_events.chat_message, {
      content: 'Client message',
      chatId: clientChatId,
    });
  });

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
