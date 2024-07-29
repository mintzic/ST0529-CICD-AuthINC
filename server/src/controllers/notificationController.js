const model = require("../models/notification");
const taskModel = require("../models/tasks");

module.exports.createNotificationTask = async function (req, res) {
  try {
    const { type_name, category_name, content, priority, userIds } = req.body;
    const { userId, siteId } = res.locals;
    const data = {
      tableName: "um_notification_user_site",
      pkName: null,
      payloadMsg: { task: "sendNotification", content: content, type_name: type_name, category_name: category_name, currentSiteId: siteId },
      priorityStatus: priority.toUpperCase(),
      taskByUser: userId,
      siteId: siteId,
      userId: userId,
    };

    const task_id = await taskModel.createTaskModel(...Object.values(data));
    const status_id = await taskModel.getStatusId("Pending");
    const array = Promise.all(
      userIds.map(async (i, idx) => {
        const user_site_role_id = await model.getUserSiteRoleId(i, siteId);
        return [null, user_site_role_id];
      })
    );

    await taskModel.createTaskQueueModel(array, task_id, status_id).then(() => {
      res.status(200).send();
    });
  } catch (error) {
    res.status(500).send("Error creating task");
  }
};

module.exports.createNotification = async function (notification_user_id, user_id, site_id, type_name, content, category_type) {
  try {
    return await model.createNotification(notification_user_id, user_id, site_id, type_name, content, category_type);
  } catch (error) {
    console.error("Error creating notification", error);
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
    const notifications = await model.getAllNotifications();
    res.status(200).json(notifications);
  } catch (error) {
    res.status(500).send("Error fetching notifications");
  }
};

module.exports.getNotificationById = async function (req, res) {
  try {
    const { id } = req.body;

    const notification = await model.getNotificationById(id);
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).send("Error fetching notification");
  }
};

module.exports.getNotificationByType = async function (req, res) {
  try {
    const { type } = req.body;

    const notification = await model.getNotificationByType(type);
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).send("Error fetching notification");
  }
};

module.exports.getNotificationByCategory = async function (req, res) {
  try {
    const { category } = req.body;

    const notification = await model.getNotificationByCategory(category);
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).send("Error fetching notification");
  }
};

module.exports.getNotificationByTypeCategory = async function (req, res) {
  try {
    const { type, category } = req.body;

    const notification = await model.getNotificationByTypeCategory(type, category);
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).send("Error fetching notification");
  }
};

module.exports.getNotificationBySite = async function (req, res) {
  try {
    const siteId = res.body.siteId || res.locals.siteId;

    const notification = await model.getNotificationBySite(siteId);
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).send("Error fetching notification");
  }
};

module.exports.getNotificationBySiteType = async function (req, res) {
  try {
    const siteId = res.body.siteId || res.locals.siteId;
    const { type } = res.body;

    const notification = await model.getNotificationBySiteType(siteId, type);
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).send("Error fetching notification");
  }
};

module.exports.getNotificationBySiteCategory = async function (req, res) {
  try {
    const siteId = res.body.siteId || res.locals.siteId;
    const { category } = res.body;

    const notification = await model.getNotificationBySiteCategory(siteId, category);
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).send("Error fetching notification");
  }
};

module.exports.getNotificationBySiteTypeCategory = async function (req, res) {
  try {
    const siteId = res.body.siteId || res.locals.siteId;
    const { type, category } = res.body;

    const notification = await model.getNotificationBySiteTypeCategory(siteId, type, category);
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).send("Error fetching notification");
  }
};
