const winston = require('winston');
const { PrismaClient } = require('@prisma/client');
const axios = require('axios');
const dotenv = require('dotenv');
const prisma = new PrismaClient();

dotenv.config();
const IPDATA_API_KEY = process.env.IPDATA_API_KEY;

// Winston custom level set up
const customLevels = {
  levels: {
    critical: 0,    // Most critical
    error: 1,
    warn: 2,
    info: 3,
    http: 4,
    debug: 5,
    trace: 6,    // Least critical
  }
};

function sanitizeIPAddress(ipAddress) {
  if (ipAddress === '::1') {
    return ipAddress; // Return IPv6 loopback as is
  }
  const ipWithPortRegex = /^(.*?)(:\d+)?$/; // Match IP with optional port
  const match = ipAddress.match(ipWithPortRegex);
  return match ? match[1] : ipAddress; // Return IP without port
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

    console.log('This is the error message: ', error_message);
    
    let errorData = null;
    if (error_message && typeof error_message === 'object') {
      errorData = JSON.stringify({
        name: error_message.name || 'UNKNOWN_ERROR_NAME',
        message: error_message.message || 'UNKNOWN_ERROR_MESSAGE',
      });
    } else if (error_message) {
      errorData = JSON.stringify({ message: error_message });
    }
  
    // Sanitize the IP address to remove ports
    const sanitizedIP = sanitizeIPAddress(user_ip);

    // Fetch IP data from IPData API
    let country_name = 'UNKNOWN_COUNTRY';
    let carrier_name = 'UNKNOWN_CARRIER';

    if (sanitizedIP && sanitizedIP !== 'UNKNOWN_IP') {
      try {
        const response = await axios.get(
          `https://api.ipdata.co/${user_ip}?api-key=${IPDATA_API_KEY}`
        );
        country_name = response.data.country_name || 'UNKNOWN_COUNTRY';
        carrier_name = response.data.carrier?.name || 'UNKNOWN_CARRIER';
      } catch (error) {
        console.error('Failed to fetch IP details:', error.message);
      }
    } else {
      console.log('There is no IP address');
    }

    console.log('--- Ip data ---');
    console.log('Country: ', country_name);
    console.log('Carrier: ', carrier_name);
    console.log('Log level: ', info.level);

    // Use Prisma to insert log data into the database
    prisma.um_request_log
      .create({
        data: {
          request_method,
          api_requested,
          headers: JSON.stringify(headers), // Store headers as a JSON string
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
      })
      .catch((error) => {
        console.error('Failed to log request to database:', error);
      });

    callback();
  }
};

// Initialize Winston with Prisma and Application Insights transports
const logger = winston.createLogger({
  levels: customLevels.levels,
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new PrismaTransport({ stream: process.stdout }), // Configure PrismaTransport
  ],
});

module.exports = logger;
