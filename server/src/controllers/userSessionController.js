const userSessionModel = require('../models/userSessionModel');
const logger = require('../logger.js');

module.exports.getUserSession = async (req, res) => {
  try {
    const { userId, siteId } = req.user;

    const sessionData = await userSessionModel.findUserSession(userId, siteId, req.cookies.refresh_token);

    if (!sessionData) {
      logger.warning('Request logged', {
        request_method: req.method,
        api_requested: req.originalUrl,
        body: req.body,
        headers: req.headers,
        user_ip: req.headers['x-forwarded-for'] || req.ip,
        user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS', 
        error_message: 'Session Data Not Found!', 
        site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
        user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
      });
  
      return res.status(404).json({ message: 'Session data not found' });
    }

    logger.info('Request logged', {
      request_method: req.method,
      api_requested: req.originalUrl,
      body: req.body,
      headers: req.headers,
      user_ip: req.headers['x-forwarded-for'] || req.ip,
      user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS', 
      error_message: 'UNCHECKED', 
      site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
      user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
    });

    return res.status(200).json(sessionData);
  } catch (error) {
    console.error('Error retrieving session data:', error);

    logger.error('Request logged', {
      request_method: req.method,
      api_requested: req.originalUrl,
      body: req.body,
      headers: req.headers,
      user_ip: req.headers['x-forwarded-for'] || req.ip,
      user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS', 
      error_message: error || 'Internal server error', 
      site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
      user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
    });

    return res.status(500).json({ message: 'Internal server error' });
  }
};
