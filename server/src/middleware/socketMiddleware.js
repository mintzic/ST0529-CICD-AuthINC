require('dotenv').config();
const jwt = require('jsonwebtoken');
const cookie = require('cookie');
const roleModel = require('../models/roleModel');
const model = require('../models/userSessionModel');

// Token extraction strategies
const getTokenFromCookies = (socket) => {
  try {
    const cookies = socket.handshake.headers.cookie;
    if (!cookies) return null;

    const parsedCookies = cookie.parse(cookies);
    console.log('Parsed cookies:', parsedCookies);
    return parsedCookies.accessToken || parsedCookies.refresh_token;
  } catch (error) {
    console.error('Cookie parsing failed:', error.message);
    return null;
  }
};

const getTokenFromHeaders = (socket) => {
  return socket.handshake.auth?.token || socket.handshake.headers?.token;
};

// Verify token with multiple possible secrets
const verifyToken = async (token) => {
  const secrets = [process.env.JWT_ACCESS_SECRET_KEY, process.env.JWT_REFRESH_SECRET_KEY].filter(Boolean);

  let lastError = null;

  for (const secret of secrets) {
    try {
      return jwt.verify(token, secret);
    } catch (error) {
      lastError = error;
    }
  }

  // If we get here, no secrets worked
  throw lastError || new jwt.JsonWebTokenError('Invalid token');
};

// User resolution with enhanced error handling
const resolveUserFromToken = async (token) => {
  try {
    const decoded = await verifyToken(token);

    if (decoded.user_id && decoded.site_id) {
      return {
        userId: parseInt(decoded.user_id),
        siteId: parseInt(decoded.site_id),
      };
    }

    const userData = await model.findUserSession(token);
    if (!userData?.user_id || !userData?.site_id) {
      throw new Error('Invalid user session data');
    }

    return {
      userId: userData.user_id,
      siteId: userData.site_id,
    };
  } catch (error) {
    console.error('User resolution failed:', error.message);
    throw error;
  }
};

const resolveUserType = async (userId, siteId) => {
  try {
    const hasSupport = await roleModel.getRolePermissionByUserId(userId, siteId);
    return hasSupport ? 'support' : 'user';
  } catch (error) {
    console.error('Role resolution failed:', error.message);
    return 'user';
  }
};

// Main middleware
module.exports.authMiddleware = async (socket, next) => {
  try {
    const token = getTokenFromCookies(socket) || getTokenFromHeaders(socket);

    console.log('Token:', token);

    if (!token) {
      console.log('No token provided - defaulting to guest');
      socket.userId = socket.id;
      socket.userType = 'guest';
      socket.authenticated = false;
      return next();
    }

    try {
      const { userId, siteId } = await resolveUserFromToken(token);
      const userType = await resolveUserType(userId, siteId);

      socket.userId = userId;
      socket.siteId = siteId;
      socket.userType = userType;

      socket.on('get_user', async (callback) => {
        callback({
          userId: socket.userId,
          siteId: socket.siteId,
          userType: socket.userType,
        });
      });

      console.log(`Authentication successful - User: ${userId}, Type: ${userType}, Site: ${siteId}`);

      next();
    } catch (error) {
      let errorCode = 'AUTH_FAILED';
      let errorMessage = 'Authentication failed';

      // Handle specific token errors
      if (error instanceof jwt.TokenExpiredError) {
        errorCode = 'TOKEN_EXPIRED';
        errorMessage = 'Authentication token has expired';
        console.error('Token expired:', error.message);
      } else if (error instanceof jwt.JsonWebTokenError) {
        errorCode = 'INVALID_TOKEN';
        errorMessage = 'Invalid authentication token';
        console.error('Invalid token:', error.message, {
          token: token.slice(0, 10) + '...',
          error: error.stack,
        });
      } else {
        console.error('Authentication error:', error.message);
      }

      socket.emit('auth_error', { code: errorCode, message: errorMessage });

      socket.userId = socket.id;
      socket.userType = 'guest';
      next();
    }
  } catch (error) {
    console.error('Critical middleware error:', error);
    next(new Error('Internal authentication error'));
  }
};
