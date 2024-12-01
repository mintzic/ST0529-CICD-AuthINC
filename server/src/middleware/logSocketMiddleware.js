const logger = require('../logger');

const logSocketMiddleware = (socket, next) => {
  // Store the original emit
  const originalEmit = socket.emit;

  socket.emit = function (event, data) {
    if (event === 'error') {
      // Log error events
      logger.error('Request logged', {
        request_method: 'SOCKET',
        api_requested: socket.event || 'unknown_event',
        user_ip: socket.handshake.address,
        user_os: socket.handshake.headers['user-agent'] || 'UNKNOWN_USER_OS',
        headers: socket.handshake.headers,
        body: socket.lastMessage || {},
        error_message: data.message || 'Socket error',
        site_id: socket.site_id,
        user_id: socket.userId,
      });
    }
    return originalEmit.apply(this, arguments);
  };

  // Store original on method
  const originalOn = socket.on;

  // Override the on method to wrap all event handlers
  socket.on = function (event, handler) {
    if (typeof handler !== 'function') {
      return originalOn.apply(this, arguments);
    }

    return originalOn.call(this, event, async (...args) => {
      // Store the last message for error logging
      socket.lastMessage = args[0];
      socket.event = event;

      try {
        await handler.apply(this, args);

        // Log successful events
        logger.info('Request logged', {
          request_method: 'SOCKET',
          api_requested: event,
          user_ip: socket.handshake.address,
          user_os: socket.handshake.headers['user-agent'] || 'UNKNOWN_USER_OS',
          headers: socket.handshake.headers,
          body: args[0],
          error_message: 'UNCHECKED',
          site_id: socket.site_id,
          user_id: socket.userId,
        });
      } catch (error) {
        let severity = 'error';
        if (error.status === 401 || error.status === 403) {
          severity = 'critical';
        } else if (error.status >= 400 && error.status < 500) {
          severity = 'warning';
        }

        logger[severity]('Request logged', {
          request_method: 'SOCKET',
          api_requested: event,
          user_ip: socket.handshake.address,
          user_os: socket.handshake.headers['user-agent'] || 'UNKNOWN_USER_OS',
          headers: socket.handshake.headers,
          body: args[0],
          error_message: error.message || 'Socket event error',
          site_id: socket.site_id,
          user_id: socket.userId,
        });

        socket.emit('error', { message: error.message });
      }
    });
  };

  next();
};

module.exports = logSocketMiddleware;
