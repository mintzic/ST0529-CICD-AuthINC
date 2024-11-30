const model = require('../models/tasks');
const validator = require('validator');
const logger = require('../logger.js');

module.exports.getAllTasks = async (req, res) => {
  const cursor = req.query.cursor;
  const take = parseInt(req.query.take);
  const priority = req.query.priority;
  const date = req.query.date;
  const sortBy = req.query.sortBy || 'created_at';
  const sortOrder = req.query.sortOrder || 'desc';
  const status = req.query.status;
  const page = parseInt(req.query.page);

  console.log('Cursor:', cursor);
  try {
    let result;
    if (page) {
      result = await model.getTasksForPage(page, take, priority, date, sortBy, sortOrder, status);
    } else {
      result = await model.getAllTasks(cursor, take, priority, date, sortBy, sortOrder, status);
    }

    logger.info('Request logged', {
      request_method: req.method,
      api_requested: req.originalUrl,
      body: req.body,
      headers: req.headers,
      user_ip: req.headers['x-forwarded-for'] || req.ip,
      user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
      error_message: 'UNCHECKED',
      site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
      user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
    });

    return res.status(200).json(result);
  } catch (error) {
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

module.exports.getTaskById = async (req, res) => {
  const task_id = parseInt(req.query.task_id);
  if (isNaN(task_id) || task_id <= 0) {
    logger.warning('Request logged', {
      request_method: req.method,
      api_requested: req.originalUrl,
      body: req.body,
      headers: req.headers,
      user_ip: req.headers['x-forwarded-for'] || req.ip,
      user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
      error_message: 'Invalid Task ID!',
      site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
      user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
    });

    return res.status(400).json({ error: 'Invalid task_id' });
  }

  return model
    .getTaskById(task_id)
    .then((task) => {
      if (!task) {
        return res.status(404).json({ error: 'Task not found' });
      }

      logger.info('Request logged', {
        request_method: req.method,
        api_requested: req.originalUrl,
        body: req.body,
        headers: req.headers,
        user_ip: req.headers['x-forwarded-for'] || req.ip,
        user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
        error_message: 'UNCHECKED',
        site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
        user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
      });

      return res.status(200).json(task);
    })
    .catch((error) => {
      console.error('Error in getTaskById:', error);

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

      return res.status(500).json({ error: 'An error occurred while fetching the task' });
    });
};

module.exports.getSitesForUser = async (req, res) => {
  const user_id = parseInt(req.query.user_id);
  if (isNaN(user_id) || user_id <= 0) {
    logger.warning('Request logged', {
      request_method: req.method,
      api_requested: req.originalUrl,
      body: req.body,
      headers: req.headers,
      user_ip: req.headers['x-forwarded-for'] || req.ip,
      user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
      error_message: 'Invalid User ID!',
      site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
      user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
    });

    return res.status(400).json({ error: 'Invalid user_id' });
  }

  return model
    .getSitesForUser(user_id)
    .then((sites) => {
      logger.info('Request logged', {
        request_method: req.method,
        api_requested: req.originalUrl,
        body: req.body,
        headers: req.headers,
        user_ip: req.headers['x-forwarded-for'] || req.ip,
        user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
        error_message: 'UNCHECKED',
        site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
        user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
      });

      return res.status(200).json(sites);
    })
    .catch((error) => {
      console.error('Error in getSitesForUser:', error);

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

      return res.status(500).json({ error: 'An error occurred while fetching sites' });
    });
};

module.exports.deleteTask = async (req, res) => {
  const task_id = parseInt(req.body.task_id);
  const user_id = parseInt(req.body.user_id);
  const site_id = parseInt(req.body.site_id);

  if (isNaN(task_id) || isNaN(user_id) || isNaN(site_id) || task_id <= 0 || user_id <= 0 || site_id <= 0) {
    logger.warning('Request logged', {
      request_method: req.method,
      api_requested: req.originalUrl,
      body: req.body,
      headers: req.headers,
      user_ip: req.headers['x-forwarded-for'] || req.ip,
      user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
      error_message: 'Invalid Input Parameters!',
      site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
      user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
    });

    return res.status(400).json({ error: 'Invalid input parameters' });
  }

  return model
    .deleteTask(task_id, user_id, site_id)
    .then(() => {
      return res.sendStatus(200);
    })
    .catch((error) => {
      console.error('Error in deleteTask:', error);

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

      return res.status(500).json({ error: 'An error occurred while deleting the task' });
    });
};

module.exports.getQueueByTaskId = async (req, res) => {
  const task_id = parseInt(req.query.task_id);
  const cursor = parseInt(req.query.cursor);
  const take = parseInt(req.query.take);
  const statusFilter = validator.escape(req.query.statusFilter || '');

  if (isNaN(task_id) || task_id <= 0) {
    logger.warning('Request logged', {
      request_method: req.method,
      api_requested: req.originalUrl,
      body: req.body,
      headers: req.headers,
      user_ip: req.headers['x-forwarded-for'] || req.ip,
      user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
      error_message: 'Invalid Task ID!',
      site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
      user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
    });

    return res.status(400).json({ error: 'Invalid task_id' });
  }

  return model
    .getAllTaskQueueByTaskId(task_id, cursor, take, statusFilter)
    .then((task) => {
      logger.info('Request logged', {
        request_method: req.method,
        api_requested: req.originalUrl,
        body: req.body,
        headers: req.headers,
        user_ip: req.headers['x-forwarded-for'] || req.ip,
        user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
        error_message: 'UNCHECKED',
        site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
        user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
      });

      return res.status(200).json(task);
    })
    .catch((error) => {
      console.error('Error in getQueueByTaskId:', error);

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

      return res.status(500).json({ error: 'An error occurred while fetching the task queue' });
    });
};

module.exports.getTaskLength = async (req, res) => {
  return model
    .getTaskLength()
    .then((taskLength) => {
      logger.info('Request logged', {
        request_method: req.method,
        api_requested: req.originalUrl,
        body: req.body,
        headers: req.headers,
        user_ip: req.headers['x-forwarded-for'] || req.ip,
        user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
        error_message: 'UNCHECKED',
        site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
        user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
      });

      return res.status(200).json(taskLength);
    })
    .catch((error) => {
      console.error('Error in getTaskLength:', error);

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

      return res.status(500).json({ error: 'An error occurred while fetching task length' });
    });
};

module.exports.getTaskPages = async (req, res) => {
  return model
    .getTaskLength()
    .then((taskLength) => {
      const taskPages = Math.ceil(taskLength / 10);

      logger.info('Request logged', {
        request_method: req.method,
        api_requested: req.originalUrl,
        body: req.body,
        headers: req.headers,
        user_ip: req.headers['x-forwarded-for'] || req.ip,
        user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
        error_message: 'UNCHECKED',
        site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
        user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
      });

      return res.status(200).json(taskPages);
    })
    .catch((error) => {
      console.error('Error in getTaskLength:', error);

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

      return res.status(500).json({ error: 'An error occurred while fetching task length' });
    });
};

module.exports.getQueueByTaskIdAndFilter = async (req, res) => {
  const task_id = parseInt(req.query.task_id);
  const cursor = parseInt(req.query.cursor);
  const take = parseInt(req.query.take);
  const filter = validator.escape(req.query.filter || '');

  if (isNaN(task_id) || task_id <= 0) {
    logger.warning('Request logged', {
      request_method: req.method,
      api_requested: req.originalUrl,
      body: req.body,
      headers: req.headers,
      user_ip: req.headers['x-forwarded-for'] || req.ip,
      user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
      error_message: 'Invalid Task ID!',
      site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
      user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
    });

    return res.status(400).json({ error: 'Invalid task_id' });
  }

  return model
    .getAllTaskQueueByTaskIdAndFilter(task_id, filter, cursor, take)
    .then((task) => {
      logger.info('Request logged', {
        request_method: req.method,
        api_requested: req.originalUrl,
        body: req.body,
        headers: req.headers,
        user_ip: req.headers['x-forwarded-for'] || req.ip,
        user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
        error_message: 'UNCHECKED',
        site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
        user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
      });

      return res.status(200).json(task);
    })
    .catch((error) => {
      console.error('Error in getQueueByTaskIdAndFilter:', error);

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

      return res.status(500).json({
        error: 'An error occurred while fetching the filtered task queue',
      });
    });
};

module.exports.getStatusOptions = async (req, res) => {
  try {
    const statuses = await model.getStatusOptions();

    logger.info('Request logged', {
      request_method: req.method,
      api_requested: req.originalUrl,
      body: req.body,
      headers: req.headers,
      user_ip: req.headers['x-forwarded-for'] || req.ip,
      user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
      error_message: 'UNCHECKED',
      site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
      user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
    });

    return res.status(200).json(statuses);
  } catch (error) {
    console.error('Error in getStatusOptions:', error);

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

    return res.status(500).json({ error: 'An error occurred while fetching status options' });
  }
};
