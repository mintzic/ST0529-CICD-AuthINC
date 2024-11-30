const { stat } = require('fs');
const statisticsModel = require('../models/statisticsModel');
const decryptData = require('../lib/decryptData');
const e = require('express');
require('dotenv').config();
const logger = require('../logger.js');

module.exports.getAllUserActivityByDate = async (req, res) => {
  const user_id = 3;
  const site_id = 1;
  const { date } = req.query;

  try {
    const result = await statisticsModel.getAllUserActivityByDate(user_id, site_id, date);
    return res.json(result);
  } catch (error) {
    console.error('Error fetching user activity:', error);

    logger.error('Request logged', {
      request_method: req.method,
      api_requested: req.originalUrl,
      body: req.body,
      headers: req.headers,
      user_ip: req.headers['x-forwarded-for'] || req.ip,
      user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
      error_message: error || 'Internal server error',
      site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
      user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
    });

    return res.status(500).json({ error: error.message });
  }
};

module.exports.getUserActivityByDateRange = async (req, res) => {
  const user_id = 3;
  const site_id = 1;
  const { startDate, endDate } = req.query;

  try {
    if (!startDate || !endDate) {
      logger.warning('Request logged', {
        request_method: req.method,
        api_requested: req.originalUrl,
        body: req.body,
        headers: req.headers,
        user_ip: req.headers['x-forwarded-for'] || req.ip,
        user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
        error_message: 'Start and End Date Required!',
        site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
        user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
      });

      return res.status(400).json({ error: 'Start date and end date are required' });
    }

    // Validate date format
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      logger.warning('Request logged', {
        request_method: req.method,
        api_requested: req.originalUrl,
        body: req.body,
        headers: req.headers,
        user_ip: req.headers['x-forwarded-for'] || req.ip,
        user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
        error_message: 'Invalid Date Format!',
        site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
        user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
      });

      return res.status(400).json({ error: 'Invalid date format' });
    }

    // Validate date range
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays > 30) {
      logger.warning('Request logged', {
        request_method: req.method,
        api_requested: req.originalUrl,
        body: req.body,
        headers: req.headers,
        user_ip: req.headers['x-forwarded-for'] || req.ip,
        user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
        error_message: 'Date Range Cannot Exceed 30 Days!',
        site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
        user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
      });

      return res.status(400).json({ error: 'Date range cannot exceed 30 days' });
    }

    const result = await statisticsModel.getUserActivityByDateRange(user_id, site_id, startDate, endDate);
    return res.json(result);
  } catch (error) {
    console.error('Error fetching user activity range:', error);

    logger.error('Request logged', {
      request_method: req.method,
      api_requested: req.originalUrl,
      body: req.body,
      headers: req.headers,
      user_ip: req.headers['x-forwarded-for'] || req.ip,
      user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
      error_message: error || 'Internal server error',
      site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
      user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
    });

    return res.status(500).json({ error: error.message });
  }
};

module.exports.getAllTickets = async (req, res) => {
  const user_id = 3;
  const site_id = 1;

  console.log('Controller: Getting tickets for user_id:', user_id, 'site_id:', site_id);

  try {
    const result = await statisticsModel.getAllTickets(user_id, site_id);
    console.log('Controller: Successfully retrieved ticket count:', result);
    return res.json({ count: result });
  } catch (error) {
    console.error('Controller Error getting All Tickets:', error);

    logger.error('Request logged', {
      request_method: req.method,
      api_requested: req.originalUrl,
      body: req.body,
      headers: req.headers,
      user_ip: req.headers['x-forwarded-for'] || req.ip,
      user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
      error_message: error || 'Internal server error',
      site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
      user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
    });

    return res.status(500).json({ error: error.message });
  }
};

module.exports.getAllStatTask = async (req, res) => {
  try {
    const result = await statisticsModel.getAllStatTask();
    return res.json({ count: result });
  } catch (error) {
    console.error('Controller Error getting AllEmailTask ', error);

    logger.error('Request logged', {
      request_method: req.method,
      api_requested: req.originalUrl,
      body: req.body,
      headers: req.headers,
      user_ip: req.headers['x-forwarded-for'] || req.ip,
      user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
      error_message: error || 'Internal server error',
      site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
      user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
    });

    return res.status(500).json({ error: error.message });
  }
};

module.exports.getAllTaskQueue = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate) {
      logger.warning('Request logged', {
        request_method: req.method,
        api_requested: req.originalUrl,
        body: req.body,
        headers: req.headers,
        user_ip: req.headers['x-forwarded-for'] || req.ip,
        user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
        error_message: 'Start and End Date Required!',
        site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
        user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
      });

      return res.status(400).json({ error: 'Start date and end date are required' });
    }

    const result = await statisticsModel.getAllTasksQueue(startDate, endDate);
    return res.json(result);
  } catch (error) {
    console.error(error);

    logger.error('Request logged', {
      request_method: req.method,
      api_requested: req.originalUrl,
      body: req.body,
      headers: req.headers,
      user_ip: req.headers['x-forwarded-for'] || req.ip,
      user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
      error_message: error || 'Internal server error',
      site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
      user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
    });

    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports.getSingleDayTasks = async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) {
      logger.warning('Request logged', {
        request_method: req.method,
        api_requested: req.originalUrl,
        body: req.body,
        headers: req.headers,
        user_ip: req.headers['x-forwarded-for'] || req.ip,
        user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
        error_message: 'Date Required!',
        site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
        user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
      });

      return res.status(400).json({ error: 'Date is required' });
    }
    const result = await statisticsModel.getDailyTask(date);
    return res.json(result);
  } catch (error) {
    console.error(error);

    logger.error('Request logged', {
      request_method: req.method,
      api_requested: req.originalUrl,
      body: req.body,
      headers: req.headers,
      user_ip: req.headers['x-forwarded-for'] || req.ip,
      user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
      error_message: error || 'Internal server error',
      site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
      user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
    });

    return res.status(500).json({ error: 'Internal server error' });
  }
};
