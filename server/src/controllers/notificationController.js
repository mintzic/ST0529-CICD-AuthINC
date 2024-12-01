const model = require('../models/notification');
const taskModel = require('../models/tasks');
const logger = require('../logger.js');

module.exports.createNotificationTask = async function (req, res, next) {
  try {
    const { type_name, category_name, content, priority, site_id } = req.body;
    const user_id = res.locals.user_id || req.body.user_id;
    let user_ids = req.body.user_ids || [];

    if (!type_name || !category_name || !content || !priority || !user_id || !site_id) {
      res.locals.error = [400, 'Missing required fields', 'Missing required fields'];
      return next();
    }

    if (!user_ids) {
      user_ids = await model.getAllUsersFromSite(site_id);
      console.log('User IDs: ', user_ids);
    }
    // Adding the super admin (user_id) and removing duplicates using a Set
    user_ids = Array.from(new Set([...user_ids, user_id]));
    console.log('User IDs: ', user_ids);

    const data = {
      taskName: 'sendNotification',
      tableName: 'um_user',
      pkName: 'user_id',
      payload: {
        content: content,
        data: user_ids,
        siteId: site_id,
        others: { type: type_name, category: category_name },
      },
      priority: priority[0].toUpperCase() + priority.slice(1).toLowerCase(),
      taskByUser: parseInt(user_id),
      siteId: parseInt(site_id),
    };

    // console.log("Received Controller: ", data);

    await taskModel.createTaskModel(...Object.values(data));
    res.locals.success = 'Notification created successfully';
    next();
  } catch (error) {
    res.locals.error = [500, 'Error creating notification', error];
    next();
  }
};

module.exports.getAllTypes = async function (req, res) {
  try {
    const types = await model.getAllTypes();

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

    res.status(200).json(types);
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

    res.status(500).send('Error fetching types');
  }
};

module.exports.getAllCategories = async function (req, res) {
  try {
    const categories = await model.getAllCategories();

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

    res.status(200).json(categories);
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

    res.status(500).send('Error fetching categories');
  }
};

module.exports.getNotificationLength = async function (req, res) {
  try {
    const length = await model.getNotificationLength();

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

    res.status(200).json(length);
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

    res.status(500).send('Error fetching notification length');
  }
};

module.exports.createNotification = async function (
  notification_user_id,
  user_id,
  site_id,
  type_name,
  content,
  category_type
) {
  try {
    return await model.createNotification(notification_user_id, user_id, site_id, type_name, content, category_type);
  } catch (error) {
    console.error('Error creating notification', error);
    return Promise.reject(error);
  }
};

module.exports.deleteNotification = async function (req, res, next) {
  try {
    const { user_id, site_id } = res.locals;
    const { notification_id } = req.body;

    await model.deleteNotification(notification_id, user_id, site_id);
    res.locals.success = 'Notification deleted successfully';
    next();
  } catch (error) {
    res.locals.error = [500, 'Error deleting notification', error];
    next();
  }
};

module.exports.deleteNotificationCategory = async function (req, res, next) {
  try {
    const { user_id, site_id } = req.body || res.locals;
    const { category } = req.body;
    const category_id = await model.getCategoryId(category);

    await model.deleteNotificationCategory(category_id, user_id, site_id);
    res.locals.success = 'Notification category deleted successfully';
    next();
  } catch (error) {
    res.locals.error = [500, 'Error deleting notification category', error];
    next();
  }
};

module.exports.deleteNotificationType = async function (req, res, next) {
  try {
    const { user_id, site_id } = req.body || res.locals;
    const { type } = req.body;
    const type_id = await model.getTypeId(type);

    await model.deleteNotificationType(type_id, user_id, site_id);
    res.locals.success = 'Notification type deleted successfully';
    next();
  } catch (error) {
    res.locals.error = [500, 'Error deleting notification type', error];
    next();
  }
};

module.exports.getAllNotifications = async function (req, res) {
  try {
    const { cursor, take } = req.query;

    const notifications = await model.getAllNotifications(parseInt(cursor), parseInt(take));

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

    res.status(200).json(notifications);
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

    res.status(500).send('Error fetching notifications');
  }
};

module.exports.getNotificationById = async function (req, res) {
  try {
    const { notification_id } = req.query;

    const notification = await model.getNotificationById(parseInt(notification_id));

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

    res.status(200).json(notification);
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

    res.status(500).send('Error fetching notification');
  }
};

module.exports.getNotificationByType = async function (req, res) {
  try {
    const { type, cursor, take } = req.query;

    const notification = await model.getNotificationByType(type, parseInt(cursor), parseInt(take));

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

    res.status(200).json(notification);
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

    res.status(500).send('Error fetching notification');
  }
};

module.exports.getNotificationByCategory = async function (req, res) {
  try {
    const { category, cursor, take } = req.query;

    const notification = await model.getNotificationByCategory(category, parseInt(cursor), parseInt(take));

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

    res.status(200).json(notification);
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

    res.status(500).send('Error fetching notification');
  }
};

module.exports.getNotificationByTypeCategory = async function (req, res) {
  try {
    const { type, category, cursor, take } = req.query;

    const notification = await model.getNotificationByTypeCategory(type, category, parseInt(cursor), parseInt(take));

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

    res.status(200).json(notification);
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

    res.status(500).send('Error fetching notification');
  }
};

module.exports.getNotificationBySite = async function (req, res) {
  try {
    const { cursor, take } = req.query;
    const site_id = res.query.site_id || res.locals.site_id;

    const notification = await model.getNotificationBySite(parseInt(site_id), parseInt(cursor), parseInt(take));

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

    res.status(200).json(notification);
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

    res.status(500).send('Error fetching notification');
  }
};

module.exports.getNotificationBySiteType = async function (req, res) {
  try {
    const site_id = res.query.site_id || res.locals.site_id;
    const { type, cursor, take } = res.query;

    const notification = await model.getNotificationBySiteType(
      parseInt(site_id),
      type,
      parseInt(cursor),
      parseInt(take)
    );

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

    res.status(200).json(notification);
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

    res.status(500).send('Error fetching notification');
  }
};

module.exports.getNotificationBySiteCategory = async function (req, res) {
  try {
    const site_id = res.query.site_id || res.locals.site_id;
    const { category, cursor, take } = res.query;

    const notification = await model.getNotificationBySiteCategory(
      parseInt(site_id),
      category,
      parseInt(cursor),
      parseInt(take)
    );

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

    res.status(200).json(notification);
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

    res.status(500).send('Error fetching notification');
  }
};

module.exports.getNotificationBySiteTypeCategory = async function (req, res) {
  console.log('Running getNotificationBySiteTypeCategory');
  try {
    const { type, category, cursor, take } = req.query;

    // Log relevant info, but avoid logging sensitive information
    console.log(`Category: ${category}, Type: ${type}`);

    // Validation and sanitization
    const site_id = res.locals.site_id;
    if (!site_id) {
      logger.warning('Request logged', {
        request_method: req.method,
        api_requested: req.originalUrl,
        body: req.body,
        headers: req.headers,
        user_ip: req.headers['x-forwarded-for'] || req.ip,
        user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
        error_message: 'Site ID is missing!',
        site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
        user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
      });

      return res.status(400).send('Site ID is missing');
    }

    const filteredType = type ? type : undefined;
    const filteredCategory = category ? category : undefined;
    const parsedCursor = cursor ? parseInt(cursor, 10) : undefined;
    const parsedTake = parseInt(take, 10);

    if (isNaN(parsedTake)) {
      logger.warning('Request logged', {
        request_method: req.method,
        api_requested: req.originalUrl,
        body: req.body,
        headers: req.headers,
        user_ip: req.headers['x-forwarded-for'] || req.ip,
        user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
        error_message: 'Invalid Take Parameter!',
        site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
        user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
      });

      return res.status(400).send('Invalid take parameter');
    }

    console.log(filteredType);
    const notifications = await model.getNotificationBySiteTypeCategory(
      parseInt(site_id),
      filteredType,
      filteredCategory,
      parsedCursor,
      parsedTake
    );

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

    res.status(200).json(notifications);
  } catch (error) {
    console.error('Error fetching notifications:', error.message);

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

    res.status(500).send('Error fetching notifications');
  }
};

module.exports.getAllUsersFromSite = async function (req, res) {
  try {
    const site_id = res.query.site_id || res.locals.site_id;

    const users = await model.getAllUsersFromSite(parseInt(site_id));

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

    res.status(200).json(users);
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

    res.status(500).send('Error fetching users');
  }
};
