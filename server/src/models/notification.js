const prisma = require("./prisma");

module.exports.createNotification = async (notification_user_id, user_id, site_id, type_name, content, category_type) => {
  try {
    const result = await prisma.$queryRaw`
      CALL create_notification( ${notification_user_id}, ${user_id}, ${site_id}, ${type_name}, ${content}, ${category_type} );
    `;

    console.log("Notification created", result);
    return result;
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getUserSiteRoleId = async (user_id, site_id) => {
  try {
    const user_site_role_id = await prisma.um_user_site_role_permission.findFirst({
      where: {
        user_id: user_id,
        site_id: site_id,
      },
    });

    return user_site_role_id.user_site_role_permission_id;
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.deleteNotification = async (notification_id, user_site_row_id, site_id) => {
  try {
    const result = await prisma.$queryRaw`
      CALL delete_notification( ${notification_id}, ${user_site_row_id}, ${site_id} );
    `;

    console.log("Notification deleted", result);
    return result;
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getAllNotifications = async () => {
  try {
    const notifications = await prisma.um_notification_user_site.findMany();
    return notifications;
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getNotificationById = async (id) => {
  try {
    const notification = await prisma.um_notification_user_site.findFirst({
      where: {
        notification_id: id,
      },
    });

    return notification;
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getNotificationByType = async (type) => {
  try {
    const typeData = await prisma.um_notification_type.findUnique({
      where: { type_name: type },
      select: { type_id: true }, // Select only the type_id
    });

    if (!typeData) {
      throw new Error(`Notification type '${type}' not found`);
    }

    const notifications = await prisma.um_notification_user_site.findMany({
      where: {
        type_id: typeData.type_id,
      },
    });

    return notifications;
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getNotificationByCategory = async (category) => {
  try {
    const categoryData = await prisma.um_notification_category.findUnique({
      where: { category_type: category },
      select: { category_id: true }, // Select only the category_id
    });

    if (!categoryData) {
      throw new Error(`Notification category '${category}' not found`);
    }

    const notifications = await prisma.um_notification_user_site.findMany({
      where: {
        category_id: categoryData.category_id,
      },
    });

    return notifications;
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getNotificationByTypeCategory = async (type, category) => {
  try {
    const typeData = await prisma.um_notification_type.findUnique({
      where: { type_name: type },
      select: { type_id: true }, // Select only the type_id
    });

    if (!typeData) {
      throw new Error(`Notification type '${type}' not found`);
    }

    const categoryData = await prisma.um_notification_category.findUnique({
      where: { category_type: category },
      select: { category_id: true }, // Select only the category_id
    });

    if (!categoryData) {
      throw new Error(`Notification category '${category}' not found`);
    }

    const notifications = await prisma.um_notification_user_site.findMany({
      where: {
        type_id: typeData.type_id,
        category_id: categoryData.category_id,
      },
    });

    return notifications;
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getNotificationBySite = async (user_id, site_id) => {
  try {
    const user_site_role_id = await module.exports.getUserSiteRoleId(user_id, site_id);

    const notifications = await prisma.um_notification_user_site.findMany({
      where: {
        user_notification_id: user_site_role_id,
      },
    });

    return notifications;
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getNotificationBySiteType = async (user_id, site_id, type) => {
  try {
    const user_site_role_id = await module.exports.getUserSiteRoleId(user_id, site_id);

    const typeData = await prisma.um_notification_type.findUnique({
      where: { type_name: type },
      select: { type_id: true }, // Select only the type_id
    });

    if (!typeData) {
      throw new Error(`Notification type '${type}' not found`);
    }

    const notifications = await prisma.um_notification_user_site.findMany({
      where: {
        user_notification_id: user_site_role_id,
        type_id: typeData.type_id,
      },
    });

    return notifications;
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getNotificationBySiteCategory = async (user_id, site_id, category) => {
  try {
    const user_site_role_id = await module.exports.getUserSiteRoleId(user_id, site_id);

    const categoryData = await prisma.um_notification_category.findUnique({
      where: { category_type: category },
      select: { category_id: true }, // Select only the category_id
    });

    if (!categoryData) {
      throw new Error(`Notification category '${category}' not found`);
    }

    const notifications = await prisma.um_notification_user_site.findMany({
      where: {
        user_notification_id: user_site_role_id,
        category_id: categoryData.category_id,
      },
    });

    return notifications;
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getNotificationBySiteTypeCategory = async (user_id, site_id, type, category) => {
  try {
    const user_site_role_id = await module.exports.getUserSiteRoleId(user_id, site_id);

    const typeData = await prisma.um_notification_type.findUnique({
      where: { type_name: type },
      select: { type_id: true }, // Select only the type_id
    });

    if (!typeData) {
      throw new Error(`Notification type '${type}' not found`);
    }

    const categoryData = await prisma.um_notification_category.findUnique({
      where: { category_type: category },
      select: { category_id: true }, // Select only the category_id
    });

    if (!categoryData) {
      throw new Error(`Notification category '${category}' not found`);
    }

    const notifications = await prisma.um_notification_user_site.findMany({
      where: {
        user_notification_id: user_site_role_id,
        type_id: typeData.type_id,
        category_id: categoryData.category_id,
      },
    });

    return notifications;
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};
