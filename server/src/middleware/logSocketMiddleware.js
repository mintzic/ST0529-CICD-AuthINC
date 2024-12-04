const logger = require('../logger');

const logSocketMiddleware = (socket, next) => {
  // Helper function to create consistent log metadata
  const createLogMetadata = (socket, event, data, errorMessage = 'UNCHECKED') => ({
    request_method: 'SOCKET',
    api_requested: event || 'unknown_event',
    user_ip: socket.handshake?.address || 'UNKNOWN_IP',
    user_os: socket.handshake?.headers?.['user-agent'] || 'UNKNOWN_USER_OS',
    headers: socket.handshake?.headers || {},
    body: data || {},
    error_message: errorMessage,
    site_id: socket.site_id || null,
    user_id: socket.userId || null,
  });

  // Helper function to handle logging with appropriate severity
  const logWithSeverity = (severity, event, data, errorMessage) => {
    try {
      const metadata = createLogMetadata(socket, event, data, errorMessage);

      if (logger[severity]) {
        logger[severity]('Request logged', metadata);
      } else {
        // Fallback to info if severity method doesn't exist
        logger.info('Request logged', { ...metadata, intended_severity: severity });
      }
    } catch (error) {
      console.error('Socket logging failed:', error);
    }
  };

  // Store the original emit
  const originalEmit = socket.emit;

  // Override emit method
  socket.emit = function (event, data) {
    try {
      if (event === 'error') {
        logWithSeverity('error', socket.event, socket.lastMessage, data?.message || 'Socket error');
      }
    } catch (error) {
      console.error('Socket emit logging failed:', error);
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
      // Store context for error logging
      socket.lastMessage = args[0];
      socket.event = event;

      try {
        // Execute the handler
        await handler.apply(this, args);

        // Log successful events
        logWithSeverity('info', event, args[0]);
      } catch (error) {
        // Determine severity based on error status
        let severity = 'error';
        if (error?.status === 401 || error?.status === 403) {
          severity = 'critical';
        } else if (error?.status >= 400 && error?.status < 500) {
          severity = 'warning';
        }

        // Log error with appropriate severity
        logWithSeverity(severity, event, args[0], error?.message || 'Socket event error');

        // Emit error to client
        try {
          socket.emit('error', {
            message: error?.message || 'Internal server error',
            status: error?.status || 500,
          });
        } catch (emitError) {
          console.error('Failed to emit error:', emitError);
        }
      }
    });
  };

  // Handle middleware errors
  try {
    next();
  } catch (error) {
    logWithSeverity('error', 'middleware_error', {}, error?.message || 'Socket middleware error');
    next(error);
  }
};

module.exports = logSocketMiddleware;
