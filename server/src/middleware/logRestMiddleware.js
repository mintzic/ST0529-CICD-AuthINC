const logger = require('../logger');

const logRestMiddleware = (req, res, next) => {
  const originalJson = res.json;
  const originalSend = res.send;
  const originalStatus = res.status;

  let statusCode = 200;

  // Override status to capture the code
  res.status = function (code) {
    statusCode = code;
    return originalStatus.apply(this, arguments);
  };

  // Helper function to create log metadata
  const createLogMetadata = (req, errorMessage) => ({
    request_method: req.method,
    api_requested: req.originalUrl,
    user_ip: req.headers['x-forwarded-for'] || req.ip,
    user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
    headers: req.headers,
    body: req.body,
    error_message: errorMessage,
    site_id: req.body?.site_id || req.query?.site_id || null,
    user_id: req.body?.user_id || req.query?.user_id || null,
  });

  // Override json method
  res.json = function (data) {
    try {
      let severity = 'info';
      let errorMessage = null;

      // Determine severity based on status code
      if (statusCode >= 500) {
        severity = 'error';
        errorMessage = data?.error || 'Internal server error';
      } else if (statusCode === 401 || statusCode === 403) {
        severity = 'critical';
        errorMessage = data?.error || 'Unauthorized Access!';
      } else if (statusCode >= 400) {
        severity = 'warning';
        errorMessage = data?.error || 'Client error';
      }

      // Create metadata object
      const metadata = createLogMetadata(req, errorMessage);

      // Log with appropriate severity
      if (logger[severity]) {
        logger[severity]('Request logged', metadata);
      } else {
        // Fallback to info if severity method doesn't exist
        logger.info('Request logged', { ...metadata, intended_severity: severity });
      }
    } catch (error) {
      // If logging fails, don't break the application
      console.error('Logging failed:', error);
    }

    return originalJson.apply(this, arguments);
  };

  // Override send method
  res.send = function (data) {
    try {
      let severity = 'info';
      let errorMessage = null;

      if (statusCode >= 500) {
        severity = 'error';
        errorMessage = data?.error || 'Internal server error';
      } else if (statusCode === 401 || statusCode === 403) {
        severity = 'critical';
        errorMessage = data?.error || 'Unauthorized Access!';
      } else if (statusCode >= 400) {
        severity = 'warning';
        errorMessage = data?.error || 'Client error';
      }

      // Create metadata object
      const metadata = createLogMetadata(req, errorMessage);

      // Log with appropriate severity
      if (logger[severity]) {
        logger[severity]('Request logged', metadata);
      } else {
        // Fallback to info if severity method doesn't exist
        logger.info('Request logged', { ...metadata, intended_severity: severity });
      }
    } catch (error) {
      // If logging fails, don't break the application
      console.error('Logging failed:', error);
    }

    return originalSend.apply(this, arguments);
  };

  next();
};

module.exports = logRestMiddleware;
