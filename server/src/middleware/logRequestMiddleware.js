const prisma = require('../models/prisma');
const logger = require('../logger');

module.exports.logRequestMiddleware = async (req, res, next) => {
  const { user_id, site_id } = req.locals || {};
  const error_msg = res.locals.error;
  const success_msg = res.locals.success;

  try {
    if (error_msg) {
      const logData = {
        request_method: req.method,
        api_requested: req.originalUrl,
        body: req.body,
        headers: req.headers,
        user_ip: req.headers['x-forwarded-for'] || req.ip,
        user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
        error_message: error_msg[2],
        site_id: site_id !== undefined ? parseInt(site_id, 10) : null,
        user_id: user_id !== undefined ? parseInt(user_id, 10) : null,
      };

      logger.info('Request logged', logData);

      // await prisma.um_request_log.create({
      //   data: {
      //     ...logData,
      //     created_at: new Date(),
      //     headers: JSON.stringify(logData.headers),
      //     body: JSON.stringify(logData.body),
      //   },
      // });

      res.status(error_msg[0]).json({ error: error_msg[1] });
    }

    res.status(200).send(success_msg);
  } catch (error) {
    const logData = {
      request_method: req.method,
      api_requested: req.originalUrl,
      body: req.body,
      headers: req.headers,
      user_ip: req.headers['x-forwarded-for'] || req.ip,
      user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
      error_message: error.message || 'Internal server error',
      site_id: site_id !== undefined ? parseInt(site_id, 10) : null,
      user_id: user_id !== undefined ? parseInt(user_id, 10) : null,
    };

    logger.info('Request logged', logData);

    // try {
    //   await prisma.um_request_log.create({
    //     data: {
    //       ...logData,
    //       created_at: new Date(),
    //       headers: JSON.stringify(logData.headers),
    //       body: JSON.stringify(logData.body),
    //     },
    //   });
    // } catch (dbError) {
    //   console.error("Failed to log request to database:", dbError);
    // }

    return res.status(500).json({ error: 'Internal server error' });
  }
};
