const roleModel = require('../models/roleModel');
const logger = require('../logger.js');

module.exports.checkAdmin = async (req, res, next) => {
  try {
    console.log('IN CONTROLLER');
    const user_id = res.locals.user_id;
    const site_id = req.query.site_id;
    const result = await roleModel.getRolePermissionByUserId(user_id, site_id);
    console.log('Result:', result);
    if (!result) {
      logger.warning('Request logged', {
        request_method: req.method,
        api_requested: req.originalUrl,
        body: req.body,
        headers: req.headers,
        user_ip: req.headers['x-forwarded-for'] || req.ip,
        user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
        error_message: 'Missing Parameters!',
        site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
        user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
      });

      res.status(404).json({ message: 'User Not Admin', isAdmin: false });
    } else {
      next();
    }
  } catch (error) {
    console.error('Error checking super admin:', error);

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

    return res.status(500).json({ message: 'Internal server error', isAdmin: false });
  }
};
module.exports.getResult = async (req, res) => {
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

  res.status(200).json({ isAdmin: true });
};

module.exports.checkSuperAdmin = async (req, res, next) => {
  try {
    const user_id = res.locals.user_id;
    const temp_site_id = res.locals.site_id;
    const result = await roleModel.getUserRolePermissionByUserId({
      site_id: 1,
      user_id,
    });

    console.log('result:', result);
    if (!result) {
      logger.warning('Request logged', {
        request_method: req.method,
        api_requested: req.originalUrl,
        body: req.body,
        headers: req.headers,
        user_ip: req.headers['x-forwarded-for'] || req.ip,
        user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
        error_message: 'User Not Found!',
        site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
        user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
      });

      return res.status(404).json({ message: 'User Not Found' });
    } else {
      if (result.role_permission_id !== 1) {
        logger.critical('Request logged', {
          request_method: req.method,
          api_requested: req.originalUrl,
          body: req.body,
          headers: req.headers,
          user_ip: req.headers['x-forwarded-for'] || req.ip,
          user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
          error_message: 'Unauthorized Access!',
          site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
          user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
        });

        return res.status(401).json({ message: 'Unauthorized' });
      } else {
        next();
      }
    }
  } catch (error) {
    console.error('Error checking super admin:', error);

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
