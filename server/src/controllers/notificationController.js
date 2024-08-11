const model = require("../models/notification");
const taskModel = require("../models/tasks");

module.exports.createNotificationTask = async function (req, res) {
  try {
    const { type_name, category_name, content, priority } = req.body;
    const user_id = res.locals.user_id || req.body.user_id;
    const site_id = res.locals.site_id || req.body.site_id;
    let user_ids = req.body.user_ids;

    if (!user_ids) {
      await model.getAllUsersFromSite(site_id).then((users) => {
        user_ids = users.map((user) => user.user_id);
      });
    }

    const data = {
      taskName: "sendNotification",
      tableName: "um_user",
      pkName: "user_id",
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

    // console.log("Received: ", data);

    await taskModel.createTaskModel(...Object.values(data));
    res.status(200).send();
  } catch (error) {
    res.status(500).send("Error creating Notification task");
  }
};

module.exports.getAllTypes = async function (req, res) {
  try {
    const types = await model.getAllTypes();
    res.status(200).json(types);
  } catch (error) {
    res.status(500).send("Error fetching types");
  }
};

module.exports.getAllCategories = async function (req, res) {
  try {
    const categories = await model.getAllCategories();
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).send("Error fetching categories");
  }
};

module.exports.getNotificationLength = async function (req, res) {
  try {
    const length = await model.getNotificationLength();
    res.status(200).json(length);
  } catch (error) {
    res.status(500).send("Error fetching notification length");
  }
};

module.exports.createNotification = async function (notification_user_id, user_id, site_id, type_name, content, category_type) {
  try {
    return await model.createNotification(notification_user_id, user_id, site_id, type_name, content, category_type);
  } catch (error) {
    console.error("Error creating notification", error);
    return Promise.reject(error);
  }
};

module.exports.deleteNotification = async function (req, res) {
  try {
    const { user_id, site_id } = res.locals;
    const { notification_id } = req.body;
    const user_site_role_id = await model.getUserSiteRoleId(user_id, site_id);

    const notification = await model.deleteNotification(notification_id, user_site_role_id, site_id);
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).send("Error deleting notification");
  }
};

module.exports.getAllNotifications = async function (req, res) {
  try {
    const { cursor, take } = req.query;

    const notifications = await model.getAllNotifications(parseInt(cursor), parseInt(take));
    res.status(200).json(notifications);
  } catch (error) {
    res.status(500).send("Error fetching notifications");
  }
};

module.exports.getNotificationById = async function (req, res) {
  try {
    const { notification_id } = req.query;

    const notification = await model.getNotificationById(parseInt(notification_id));
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).send("Error fetching notification");
  }
};

module.exports.getNotificationByType = async function (req, res) {
  try {
    const { type, cursor, take } = req.query;

    const notification = await model.getNotificationByType(type, parseInt(cursor), parseInt(take));
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).send("Error fetching notification");
  }
};

module.exports.getNotificationByCategory = async function (req, res) {
  try {
    const { category, cursor, take } = req.query;

    const notification = await model.getNotificationByCategory(category, parseInt(cursor), parseInt(take));
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).send("Error fetching notification");
  }
};

module.exports.getNotificationByTypeCategory = async function (req, res) {
  try {
    const { type, category, cursor, take } = req.query;

    const notification = await model.getNotificationByTypeCategory(type, category, parseInt(cursor), parseInt(take));
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).send("Error fetching notification");
  }
};

module.exports.getNotificationBySite = async function (req, res) {
  try {
    const { cursor, take } = req.query;
    const site_id = res.query.site_id || res.locals.site_id;

    const notification = await model.getNotificationBySite(parseInt(site_id), parseInt(cursor), parseInt(take));
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).send("Error fetching notification");
  }
};

module.exports.getNotificationBySiteType = async function (req, res) {
  try {
    const site_id = res.query.site_id || res.locals.site_id;
    const { type, cursor, take } = res.query;

    const notification = await model.getNotificationBySiteType(parseInt(site_id), type, parseInt(cursor), parseInt(take));
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).send("Error fetching notification");
  }
};

module.exports.getNotificationBySiteCategory = async function (req, res) {
  try {
    const site_id = res.query.site_id || res.locals.site_id;
    const { category, cursor, take } = res.query;

    const notification = await model.getNotificationBySiteCategory(parseInt(site_id), category, parseInt(cursor), parseInt(take));
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).send("Error fetching notification");
  }
};

module.exports.getNotificationBySiteTypeCategory = async function (req, res) {
  try {
    const site_id = res.query.site_id || res.locals.site_id;
    const { type, category, cursor, take } = res.query;

    const notification = await model.getNotificationBySiteTypeCategory(parseInt(site_id), type, category, parseInt(cursor), parseInt(take));
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).send("Error fetching notification");
  }
};

module.exports.getAllUsersFromSite = async function (req, res) {
  try {
    const site_id = res.query.site_id || res.locals.site_id;

    const users = await model.getAllUsersFromSite(parseInt(site_id));
    res.status(200).json(users);
  } catch (error) {
    res.status(500).send("Error fetching users");
  }
};
