const prisma = require("../models/prisma");
const logger = require("../Logger");

const logRequestMiddleware = async (req, res, next) => {
  const { user_id, site_id, table_name, record_id } = req.locals || {};
  const error = res.locals.error;

  try {
    if (error_message) {
      const logData = {
        request_method: req.method,
        api_requested: req.originalUrl,
        body: req.body,
        headers: req.headers,
        user_ip: req.headers["x-forwarded-for"] || req.ip,
        user_os: req.headers["user-agent"] || "UNKNOWN_USER_OS",
        error_message: error_message,
        site_id: site_id !== undefined ? parseInt(site_id, 10) : null,
        user_id: user_id !== undefined ? parseInt(user_id, 10) : null,
      };

      logger.info("Request logged", logData);

      await prisma.um_request_log.create({
        data: {
          ...logData,
          created_at: new Date(),
          headers: JSON.stringify(logData.headers),
          body: JSON.stringify(logData.body),
        },
      });

      return res.status().json({ error: "Missing required fields" });
    }

    next();
  } catch (error) {
    const logData = {
      request_method: req.method,
      api_requested: req.originalUrl,
      body: req.body,
      headers: req.headers,
      user_ip: req.headers["x-forwarded-for"] || req.ip,
      user_os: req.headers["user-agent"] || "UNKNOWN_USER_OS",
      error_message: error.message || "Internal server error",
      site_id: site_id !== undefined ? parseInt(site_id, 10) : null,
      user_id: user_id !== undefined ? parseInt(user_id, 10) : null,
    };

    logger.info("Request logged", logData);

    try {
      await prisma.um_request_log.create({
        data: {
          ...logData,
          created_at: new Date(),
          headers: JSON.stringify(logData.headers),
          body: JSON.stringify(logData.body),
        },
      });
    } catch (dbError) {
      console.error("Failed to log request to database:", dbError);
    }

    return res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = logRequestMiddleware;
