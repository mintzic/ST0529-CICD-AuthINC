const model = require("../models/notification");
const taskModel = require("../models/tasks");

module.exports.createNotificationTask = async function (req, res) {
  try {
    const { type_name, category_name, content, priority } = req.body;
    const userId = res.locals.userId || req.body.userId;
    const siteId = res.locals.siteId || req.body.siteId;
    let userIds = req.body.userIds;

    if (!userIds) {
      await model.getAllUsersFromSite(siteId).then((users) => {
        userIds = users.map((user) => user.user_id);
      });
    }

    const data = {
      taskName: "sendNotification",
      tableName: "um_user",
      pkName: "user_id",
      payload: {
        content: content,
        data: userIds,
        siteId: siteId,
        others: { type: type_name, category: category_name },
      },
      priorityStatus: priority[0].toUpperCase() + priority.slice(1).toLowerCase(),
      taskByUser: parseInt(userId),
      siteId: parseInt(siteId),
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
    const { userId, siteId } = res.locals;
    const { id } = req.body;
    const user_site_role_id = await model.getUserSiteRoleId(userId, siteId);

    const notification = await model.deleteNotification(id, user_site_role_id, siteId);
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
    const { id } = req.query;

    const notification = await model.getNotificationById(parseInt(id));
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
    const siteId = res.query.siteId || res.locals.siteId;

    const notification = await model.getNotificationBySite(siteId, parseInt(cursor), parseInt(take));
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).send("Error fetching notification");
  }
};

module.exports.getNotificationBySiteType = async function (req, res) {
  try {
    const siteId = res.query.siteId || res.locals.siteId;
    const { type, cursor, take } = res.query;

    const notification = await model.getNotificationBySiteType(parseInt(siteId), type, parseInt(cursor), parseInt(take));
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).send("Error fetching notification");
  }
};

module.exports.getNotificationBySiteCategory = async function (req, res) {
  try {
    const siteId = res.query.siteId || res.locals.siteId;
    const { category, cursor, take } = res.query;

    const notification = await model.getNotificationBySiteCategory(parseInt(siteId), category, parseInt(cursor), parseInt(take));
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).send("Error fetching notification");
  }
};

module.exports.getNotificationBySiteTypeCategory = async function (req, res) {
  try {
    const siteId = res.query.siteId || res.locals.siteId;
    const { type, category, cursor, take } = res.query;

    const notification = await model.getNotificationBySiteTypeCategory(parseInt(siteId), type, category, parseInt(cursor), parseInt(take));
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).send("Error fetching notification");
  }
};

module.exports.getAllUsersFromSite = async function (req, res) {
  try {
    const { siteId } = res.query;

    const users = await model.getAllUsersFromSite(parseInt(siteId));
    res.status(200).json(users);
  } catch (error) {
    res.status(500).send("Error fetching users");
  }
};
