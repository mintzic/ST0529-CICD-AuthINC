const winston = require('winston');
const axios = require('axios');
const dotenv = require('dotenv');
const prisma = require('./models/prisma');

dotenv.config();
const IPDATA_API_KEY = process.env.IPDATA_API_KEY;

// Winston custom level set up
const customLevels = {
  levels: {
    critical: 0,
    error: 1,
    warn: 2,
    info: 3,
    http: 4,
    debug: 5,
    trace: 6,
  },
  colors: {
    critical: 'red bold',
    error: 'red',
    warn: 'yellow',
    info: 'green',
    http: 'cyan',
    debug: 'blue',
    trace: 'gray',
  },
};

function sanitizeIPAddress(ipAddress) {
  if (ipAddress === '::1') {
    return ipAddress;
  }
  const ipWithPortRegex = /^(.*?)(:\d+)?$/;
  const match = ipAddress.match(ipWithPortRegex);
  return match ? match[1] : ipAddress;
}

class PrismaTransport extends winston.transports.Stream {
  constructor(options) {
    super(options);
  }

  async log(info, callback) {
    const {
      level = 'info',
      request_method = 'UNKNOWN_METHOD',
      api_requested = 'UNKNOWN_URL',
      user_ip = 'UNKNOWN_IP',
      user_os = 'UNKNOWN_OS',
      headers = {},
      body = {},
      error_message,
      site_id = null,
      user_id = null,
    } = info;

    setImmediate(() => this.emit('logged', info));

    let errorData = null;
    if (error_message && typeof error_message === 'object') {
      errorData = JSON.stringify({
        name: error_message.name || 'UNKNOWN_ERROR_NAME',
        message: error_message.message || 'UNKNOWN_ERROR_MESSAGE',
      });
    } else if (error_message) {
      errorData = JSON.stringify({ message: error_message });
    }

    const sanitizedIP = sanitizeIPAddress(user_ip);

    let country_name = 'UNKNOWN_COUNTRY';
    let carrier_name = 'UNKNOWN_CARRIER';

    if (sanitizedIP && sanitizedIP !== 'UNKNOWN_IP') {
      try {
        const response = await axios.get(`https://api.ipdata.co/${user_ip}?api-key=${IPDATA_API_KEY}`);
        country_name = response.data.country_name || 'UNKNOWN_COUNTRY';
        carrier_name = response.data.carrier?.name || 'UNKNOWN_CARRIER';
      } catch (error) {
        // Silently handle API errors
      }
    }

    try {
      await prisma.um_request_log.create({
        data: {
          request_method,
          api_requested,
          headers: JSON.stringify(headers),
          body: JSON.stringify(body),
          user_ip: sanitizedIP,
          user_os,
          country_name,
          carrier_name,
          severity_level: level,
          created_at: new Date(),
          error_message: errorData,
          site_id: site_id !== undefined ? parseInt(site_id, 10) : null,
          user_id: user_id !== undefined ? parseInt(user_id, 10) : null,
        },
      });
    } catch (error) {
      // Silently handle database errors
    }

    callback();
  }
}

// Initialize Winston logger
const logger = winston.createLogger({
  levels: customLevels.levels,
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports: [new PrismaTransport({ stream: process.stdout })],
});

// Add console transport in development
if (process.env.NODE_ENV !== 'production') {
  winston.addColors(customLevels.colors);
  logger.add(
    new winston.transports.Console({
      format: winston.format.combine(winston.format.colorize(), winston.format.simple()),
    })
  );
}

// Create wrapper methods to match middleware expectations
const loggerWrapper = {
  error: (message, meta = {}) => logger.log('error', message, meta),
  warning: (message, meta = {}) => logger.log('warn', message, meta),
  critical: (message, meta = {}) => logger.log('critical', message, meta),
  info: (message, meta = {}) => logger.log('info', message, meta),
  debug: (message, meta = {}) => logger.log('debug', message, meta),
  http: (message, meta = {}) => logger.log('http', message, meta),
  trace: (message, meta = {}) => logger.log('trace', message, meta),
};

module.exports = loggerWrapper;
