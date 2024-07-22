const model = require('../models/notification');

module.exports.createNotification = function (req, res) {
    const { userid, siteid, typeid, categoryid } = req.body;

    res.locals.userid = userid; // Example user ID
    res.locals.siteid = siteid; // Example site ID
    res.locals.typeid = typeid; // Example type ID
    res.locals.categoryid = categoryid; // Example category ID
    next();
};

module.exports.getAllNotification = async (req, res, next) => {
    try {
        const notifications = await model.getAllNotificationModel();
        return res.status(200).json(notifications);
      } catch (error) {
        return res.status(500).json({ error: error.message });
      }
};

module.exports.getNotificationById = async (req, res, next) => {
    const notificationId = parseInt(req.params.id, 10); // Extract and parse notification ID from route parameters

    return model
      .getNotificationByCategoryModel(notificationId)
      .then(function () {
        return res.sendStatus(200);
      })
      .catch(function (error) {
        return res.status(500).json({ error: error.message });
      });
};

module.exports.getNotificationByType = async (req, res, next) => {
    const {notificationType} = res.locals; // Extract and parse notification ID from route parameters

    return model
      .getNotificationByCategoryModel(notificationType)
      .then(function () {
        return res.sendStatus(200);
      })
      .catch(function (error) {
        return res.status(500).json({ error: error.message });
      });
};

module.exports.getNotificationByCategory = async (req, res, next) => {
    const {notificationCategory} = res.locals; // Extract and parse notification ID from route parameters

    return model
      .getNotificationByCategoryModel(notificationCategory)
      .then(function () {
        return res.sendStatus(200);
      })
      .catch(function (error) {
        return res.status(500).json({ error: error.message });
      });
};

module.exports.deleteNotificationById = async (req, res, next) => {
    const {notificationId} = res.locals; // Extract and parse notification ID from route parameters

    return model
      .deleteNotificationByIdModel(notificationId)
      .then(function () {
        return res.sendStatus(200);
      })
      .catch(function (error) {
        return res.status(500).json({ error: error.message });
      });
};

module.exports.updateNotificationById = async (req, res, next) => {
    const {notificationId, notificationMessage} = res.locals; // Extract and parse notification ID from route parameters

    return model
      .updateNotificationByIdModel(notificationId, notificationMessage)
      .then(function () {
        return res.sendStatus(200);
      })
      .catch(function (error) {
        return res.status(500).json({ error: error.message });
      });
};