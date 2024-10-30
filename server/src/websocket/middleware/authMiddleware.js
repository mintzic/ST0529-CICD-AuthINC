require('dotenv').config();
const jwt = require('jsonwebtoken');

module.exports.authMiddleware = (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) {
      // Proceed without token
      next();
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET_KEY);
    socket.userId = decoded.userId;
    socket.siteId = decoded.siteId;
    socket.decoded = decoded;

    next();
  } catch (error) {
    console.error('Error in socket middleware', error);
    next(new Error('Authentication error: Invalid token'));
  }
};
