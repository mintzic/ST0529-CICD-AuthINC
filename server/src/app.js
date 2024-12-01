require('dotenv').config();
const express = require('express');
const createHttpError = require('http-errors');
const cors = require('cors');
const helmet = require('helmet');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');

const secret = process.env.JWT_ACCESS_SECRET_KEY;

const mainRoute = require('./routes/mainRoutes');
const { initializeWorkers } = require('./workers/runner');

// Initialize the background workers
initializeWorkers();

const app = express();

app.set('trust proxy', 1);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
});
app.use(limiter);

const corsOptions = {
  origin: [process.env.LOCAL_FRONTEND_URL, process.env.RENDER_FRONTEND_URL, process.env.CUSTOM_DOMAIN_FRONTEND_URL],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'site-api-key',
    'Set-Cookie',
    'X-Requested-With',
    'Access-Control-Allow-Origin',
  ],
  credentials: true,
  maxAge: 600,
  optionsSuccessStatus: 204, // Some legacy browsers choke on 204
};
app.use(cors(corsOptions));
// Helmet with Content Security Policy (CSP)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'blob:', '*'],
        fontSrc: ["'self'"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: [],
        blockAllMixedContent: [],
        frameAncestors: ["'none'"],
      },
    },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    referrerPolicy: { policy: 'no-referrer' },
    hidePoweredBy: true,
    frameguard: { action: 'deny' },
    xssFilter: true,
    noSniff: true,
  })
);
app.use(express.json({ limit: '25mb' })); // to process JSON in request body
app.use(express.urlencoded({ limit: '25mb', extended: true }));

// Middleware to attach log data and extract JWT information
app.use((req, res, next) => {
  req.logData = {
    request_method: req.method,
    api_requested: req.originalUrl,
    user_ip: req.headers['x-forwarded-for'] || req.ip,
    user_os: req.get('User-Agent') || 'UNKNOWN_USER_OS',
    headers: req.headers,
    body: req.body,
  };

  // Extract and decode JWT
  const token = req.headers['authorization']?.split(' ')[1];
  if (token) {
    try {
      const decoded = jwt.verify(token, secret);
      req.user_id = decoded.user_id || 'UNKNOWN_USER_ID';
      req.site_id = decoded.site_id || 'UNKNOWN_SITE_ID';
    } catch (error) {
      console.error('Invalid token:', error.message);
      req.user_id = 'UNKNOWN_USER_ID';
      req.site_id = 'UNKNOWN_SITE_ID';
    }
  }

  next();
});

app.use('/api', mainRoute);

app.use('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

app.use(function (req, res, next) {
  return next(createHttpError(404, `Unknown Resource ${req.method} ${req.originalUrl}`));
});

// eslint-disable-next-line no-unused-vars
app.use(function (err, req, res, next) {
  return res.status(err.status || 500).json({ error: err.message || 'Unknown Server Error!' });
});

module.exports = app;
