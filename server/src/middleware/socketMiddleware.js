require('dotenv').config();
const jwt = require('jsonwebtoken');
const roleModel = require('../models/roleModel');
const model = require('../models/userSessionModel');

module.exports.authMiddleware = async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.token;

    if (!token) {
      // Set as guest user
      socket.userId = socket.id;
      socket.userType = 'guest';
      return next();
    }

    try {
      // Verify JWT token
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET_KEY);
      if (decoded.user_id || decoded.site_id) {
        socket.userId = parseInt(decoded.user_id);
        socket.siteId = parseInt(decoded.site_id);
      } else {
        const userData = await model.findUserSession(token);
        socket.userId = userData.user_id;
        socket.siteId = userData.site_id;
      }

      // Check user permissions and set user type
      socket.userType = (await roleModel.getRolePermissionByUserId(socket.userId, socket.siteId)) ? 'support' : 'user';
      console.log('User type:', socket.userType);

      // socket.userType = socket.userId === 1 ? 'support' : 'user';
    } catch (error) {
      console.error('Token verification failed:', error.message);
      socket.userId = socket.id;
      socket.userType = 'guest';
    }

    next();
  } catch (error) {
    console.error('Error in socket middleware:', error);
    next(new Error('Authentication failed'));
  }
};
