const prisma = require('../models/prisma');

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
        const users = await req.prisma.user.findMany(); // Example query
        res.locals.users = users; // Store data in res.locals for further processing
        next();
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).send('Error fetching users');
    }
};

module.exports.getNotificationById = async (req, res, next) => {
    const notificationId = parseInt(req.params.id, 10); // Extract and parse notification ID from route parameters

    try {
        const notification = await prisma.um_user_notification.findMany({
            where: {
                id: notificationId,
            },
        });

        if (!notification) {
            return res.status(404).json({ error: 'Notification not found' });
        }

        res.locals.notification = notification; // Store notification in res.locals
        next(); // Call the next middleware or route handler
    } catch (error) {
        res.status(500).json({ error: `Error retrieving notification: ${error.message}` });
    }
};

module.exports.getNotificationByType = async (req, res, next) => {
    const {notificationType} = res.locals; // Extract and parse notification ID from route parameters

    try {
        const notification = await prisma.um_user_notification.findMany({
            where: {
                um_notification_type: notificationType,
            },
        });

        if (!notification) {
            return res.status(404).json({ error: 'Notification not found' });
        }
        
        return res.json(notification);
    } catch (error) {
        res.status(500).json({ error: `Error retrieving notification: ${error.message}` });
    }
};

module.exports.getNotificationByCategory = async (req, res, next) => {
    const {notificationCategory} = res.locals; // Extract and parse notification ID from route parameters

    try {
        const notification = await prisma.um_user_notification.findMany({
            where: {
                um_notification_category: notificationCategory,
            },
        });

        if (!notification) {
            return res.status(404).json({ error: 'Notification not found' });
        }
        
        return res.json(notification);
    } catch (error) {
        res.status(500).json({ error: `Error retrieving notification: ${error.message}` });
    }
};