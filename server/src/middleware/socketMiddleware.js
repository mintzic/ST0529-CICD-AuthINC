const jwt = require('jsonwebtoken');
const checkUserP = require('../lib/check_user_permission');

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
      socket.userId = parseInt(decoded.user_id);
      socket.siteId = parseInt(decoded.site_id);

      // Check user permissions and set user type
      // socket.userType = checkUserP(socket.userId, socket.siteId, [], ['superadmin', 'admin'], 'ANY')
      //   ? 'support'
      //   : 'user';

      // TAKE NOTE THE BEHIND HAS BEEN CHNAGED TO USER 
      socket.userType = socket.userId === 1 ? 'support' : 'user';
    } catch (error) {
      console.error('Token verification failed:', error.message);
      socket.userId = socket.id;
      socket.userType = 'guest';
    }

    console.log('UserId: ', socket.userId);
    console.log('SiteId: ', socket.siteId);

    next();
  } catch (error) {
    console.error('Error in socket middleware:', error);
    next(new Error('Authentication failed'));
  }
};
