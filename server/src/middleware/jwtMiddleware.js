//////////////////////////////////////////////////////
// REQUIRE DOTENV MODULE
//////////////////////////////////////////////////////
require('dotenv').config();

//////////////////////////////////////////////////////
// REQUIRE JWT MODULE
//////////////////////////////////////////////////////
const jwt = require('jsonwebtoken');
const { path } = require('../app');

//////////////////////////////////////////////////////
// SET JWT CONFIGURATION
//////////////////////////////////////////////////////
const accessSecretKey = process.env.JWT_ACCESS_SECRET_KEY;
const refreshSecretKey = process.env.JWT_REFRESH_SECRET_KEY;
const resetPasswordSecretKey = process.env.JWT_RESET_PASSWORD_SECRET_KEY;
const emailVerificationSecretKey = process.env.JWT_VERIFY_EMAIL_SECRET_KEY;
const recoveryEmailVerificationSecretKey = process.env.JWT_VERIFY_RECOVERY_EMAIL_SECRET_KEY;

const accessTokenDuration = process.env.JWT_ACCESS_EXPIRES_IN;
const refreshTokenDuration = process.env.JWT_REFRESH_EXPIRES_IN;
const resetPasswordTokenDuration = process.env.JWT_RESET_PASSWORD_EXPIRES_IN;
const emailVerificationTokenDuration = process.env.JWT_VERIFY_EMAIL_EXPIRES_IN;
const recoveryEmailVerificationTokenDuration = process.env.JWT_VERIFY_RECOVERY_EMAIL_EXPIRES_IN;

const tokenAlgorithm = process.env.JWT_ALGORITHM;

// STORE IN COOKIE
module.exports.generateLoginAccessToken = (req, res, next) => {
  console.log('Access Token Middleware');
  const payload = {
    user_id: res.locals.user_id,
    site_id: res.locals.site_id,
    issued_at: Math.floor(Date.now() / 1000),
  };

  const options = {
    algorithm: tokenAlgorithm,
    expiresIn: accessTokenDuration,
  };

  const callback = (err, token) => {
    if (err) {
      console.error('Error Generating Access Token JWT:', err);
      return res.status(500).json(err);
    } else {
      return res.status(200).json({ access_token: token });
    }
  };

  jwt.sign(payload, accessSecretKey, options, callback);
};

module.exports.generateRefreshToken = (req, res, next) => {
  console.log('Refresh Token Middleware');
  const { status_id } = res.locals;
  // If user has not been verified, do not generate a refresh token
  if (status_id != 1) {
    next();
  }

  // If user has been verified, generate a refresh token
  else {
    const payload = {
      issued_at: Date.now(),
    };

    const options = {
      algorithm: tokenAlgorithm,
      expiresIn: refreshTokenDuration,
    };

    const callback = (err, token) => {
      if (err) {
        console.error('Error Generating Refresh Token JWT:', err);
        return res.status(500).json(err);
      } else {
        if (req.cookies.refresh_token != token) {
          console.log(req.cookies.refresh_token != token);
          res.clearCookie('refresh_token', {
            httpOnly: true,
          });
        }

        // Store the token in a cookie
        res.cookie('refresh_token', token, {
          httpOnly: true,
          maxAge: 86000000,
          sameSite: 'Lax',
          secure: true,
          domain: 'authinc.site',
        });
        res.locals.refresh_token = token;
        console.log('Refresh Token Response Headers:', res.getHeaders());
        next();
      }
    };

    jwt.sign(payload, refreshSecretKey, options, callback);
  }
};

// Verify token
module.exports.verifyToken = (req, res, next) => {
  console.log('Verify Token Middleware');
  let access_token;

  // Check token in Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    access_token = req.headers.authorization.substring(7);
    console.log('Access Token:', access_token);
  }

  if (!access_token) {
    console.log('No access token');
    return res.status(401).json({ message: 'Not Authenticated' });
  }

  try {
    jwt.verify(access_token, accessSecretKey, function (err, decoded) {
      if (err) {
        if (err.name === 'TokenExpiredError') {
          console.log('Token expired');
          return res.status(401).json({ message: 'Token expired' });
        } else {
          console.log('Invalid token');
          return res.status(401).json({ message: 'Invalid token' });
        }
      } else {
        console.log('Decoded:', decoded);
        res.locals.user_id = decoded.user_id;
        res.locals.site_id = decoded.site_id;
        console.log(res.locals.user_id);
        console.log(res.locals.site_id);
        next();
      }
    });
  } catch (error) {
    console.log('verify token' + error);
    return res.status(401).json({ message: 'Invalid token' });
  }
};

module.exports.generateResetPasswordToken = (req, res, next) => {
  console.log('Reset Password Token Middleware');
  const { user_id, site_id, status_id } = res.locals;

  // If user has not been verified, do not generate a reset password token
  if (status_id === 2) {
    next();
  }

  // If user has been verified, generate a reset password token
  else {
    res.locals.service_id = 1;
    const payload = {
      user_id,
      site_id,
      issued_at: Math.floor(Date.now() / 1000),
    };

    const options = {
      algorithm: tokenAlgorithm,
      expiresIn: resetPasswordTokenDuration,
    };

    const callback = (err, token) => {
      if (err) {
        console.error('Error Generating Reset Password JWT: ', err);
        return res.status(500).json(err);
      } else {
        res.locals.token = token;
        console.log('Reset Password Token: ', token);
        next();
      }
    };
    jwt.sign(payload, resetPasswordSecretKey, options, callback);
  }
};

// Check if the token has not expired
module.exports.verifyResetPasswordToken = (req, res, next) => {
  console.log('Verify Reset Password Token Middleware');
  res.locals.service_id = 1;

  const { token } = req.body;
  console.log(token);

  try {
    const decoded = jwt.verify(token, resetPasswordSecretKey);
    console.log('Reset Password Token Decoded: ', decoded);
    res.locals.user_id = decoded.user_id;
    res.locals.site_id = decoded.site_id;
    next();
  } catch (error) {
    console.log('Reset Password Token Error: ', error);
    return res.status(401).json({ error: 'Invalid token' });
  }
};

module.exports.generateEmailVerificationToken = (req, res, next) => {
  console.log('Email Verification Token Middleware');
  const { user_id, site_id } = res.locals;

  const status_id = res.locals.status_id || null;

  // If user has not been verified, generate a verification token
  if (status_id != 1 || status_id === null) {
    res.locals.service_id = 2;
    const payload = {
      user_id,
      site_id,
      issued_at: Math.floor(Date.now() / 1000),
    };

    const options = {
      algorithm: tokenAlgorithm,
      expiresIn: emailVerificationTokenDuration,
    };

    const callback = (err, token) => {
      if (err) {
        console.error('Error Generating Verification Token JWT: ', err);
        return res.status(500).json(err);
      } else {
        res.locals.token = token;
        console.log('Verification Token: ', token);
        next();
      }
    };

    jwt.sign(payload, emailVerificationSecretKey, options, callback);
  }

  // If user has been verified, do not generate a verification token
  else {
    next();
  }
};

// Check if the token has not expired
module.exports.verifyEmailVerificationToken = (req, res, next) => {
  console.log('Verify Email Verification Token Middleware');
  res.locals.service_id = 2;

  const { token } = req.body;
  console.log(token);

  try {
    const decoded = jwt.verify(token, emailVerificationSecretKey);
    console.log(decoded);
    res.locals.user_id = decoded.user_id;
    res.locals.site_id = decoded.site_id;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// Middleware to generate recovery email verification token
module.exports.generateRecoveryEmailVerificationToken = (req, res, next) => {
  console.log('Recovery Email Verification Token Middleware');
  const { user_id, site_id } = res.locals;

  const status_id = res.locals.status_id || null;

  // If user has not been verified, generate a verification token for recovery email
  if (status_id != 1 || status_id === null) {
    res.locals.service_id = 3;
    const payload = {
      user_id,
      site_id,
      issued_at: Math.floor(Date.now() / 1000),
      email_type: 'recovery', // Indicate this is for recovery email
    };

    const options = {
      algorithm: tokenAlgorithm,
      expiresIn: recoveryEmailVerificationTokenDuration,
    };

    const callback = (err, token) => {
      if (err) {
        console.error('Error Generating Verification Token JWT: ', err);
        return res.status(500).json(err);
      } else {
        res.locals.token = token;
        console.log('Recovery Email Verification Token: ', token);
        next();
      }
    };

    // Use a different secret for recovery email token generation
    jwt.sign(payload, recoveryEmailVerificationSecretKey, options, callback);
  } else {
    // If user has already verified, skip the token generation
    next();
  }
};

module.exports.verifyRecoveryEmailVerificationToken = (req, res, next) => {
  console.log('Running Verify Recovery Email Verification Token Middleware');

  // Ensure recovery_email is set in res.locals
  if (!res.locals.recovery_email) {
    console.log('No recovery email provided, skipping verification.');
    return next(); // Skip verification if no recovery email is provided
  }

  const { token } = req.body;

  // Check if token is provided
  if (!token) {
    console.error('Token missing in recovery email verification.');
    return res.status(400).json({ error: 'Token required for recovery email verification' });
  }

  console.log('Attempting to verify recovery email token:', token);

  try {
    // Verify and decode the token
    const decoded = jwt.verify(token, recoveryEmailVerificationSecretKey);

    // Check for essential data in decoded payload
    if (!decoded.user_id || !decoded.site_id) {
      console.error('Decoded token missing user_id or site_id');
      return res.status(400).json({ error: 'Invalid token payload' });
    }

    console.log('Token successfully verified. Decoded payload:', decoded);

    // Pass user_id and site_id for further processing
    res.locals.user_id = decoded.user_id;
    res.locals.site_id = decoded.site_id;
    next();
  } catch (error) {
    // Handle specific JWT errors
    if (error.name === 'TokenExpiredError') {
      console.error('Recovery email verification token expired.');
      return res.status(401).json({ error: 'Token has expired' });
    } else if (error.name === 'JsonWebTokenError') {
      console.error('Invalid recovery email verification token.');
      return res.status(401).json({ error: 'Invalid token' });
    } else {
      console.error('Unknown error during token verification:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
};

module.exports.verifyTokenUserIdSiteId = (req, res, next) => {
  console.log('Verify Token Middleware User Id Site Id');
  
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; 

  if (!token) {
    console.log('No token');
    return res.status(401).json({ message: 'Not Authenticated' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET_KEY);
    console.log('Decoded token:', decoded); // Add this log
    
    req.user = {
      userId: parseInt(decoded.user_id),
      siteId: parseInt(decoded.site_id)
    };
    console.log('Extracted user data:', req.user); // Add this log
    next();
  } catch (error) {
    console.error('Token verification error:', error);
    return res.status(403).json({ message: 'Invalid token' });
  }
};