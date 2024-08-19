const prisma = require("./prisma");

module.exports.createNotification = async (
  notification_user_id,
  user_id,
  site_id,
  type_name,
  content,
  category_type,
) => {
  try {
    await prisma.$executeRaw`
        CALL create_notification(
          ${notification_user_id}::INT,
          ${user_id}::INT,
          ${site_id}::INT,
          ${type_name}::TEXT,
          ${content}::TEXT,
          ${category_type}::TEXT
        )
      `;

    return Promise.resolve("Notification created successfully");
  } catch (error) {
    console.log("Error creating notification", error);
    return Promise.reject(error);
  }
};

module.exports.getAllTypes = async () => {
  try {
    const types = await prisma.um_notification_type.findMany();
    return types;
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getAllCategories = async () => {
  try {
    const categories = await prisma.um_notification_category.findMany();
    return categories;
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getNotificationLength = async () => {
  try {
    const length = await prisma.um_notification_user_site.count();
    return length;
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getAllUsersFromSite = async (site_id) => {
  try {
    const users = await prisma.um_user_site_role_permission.findMany({
      where: { site_id: site_id },
      include: {
        um_user: true,
      },
    });

    const userIds = users.map((user) => user.um_user.user_id);

    return userIds;
  } catch (error) {
    console.error("Error retrieving users from site:", error);
    throw new Error("Error retrieving users from site");
  }
};

module.exports.getCategoryId = async (category_name) => {
  try {
    const category = await prisma.um_notification_category.findFirst({
      where: { category_name: category_name },
      select: { category_id: true },
    });

    return category?.category_id;
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getTypeId = async (type_name) => {
  try {
    const type = await prisma.um_notification_type.findFirst({
      where: { type_name: type_name },
      select: { type_id: true },
    });

    return type?.type_id;
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getUserSiteRoleId = async (user_id, site_id) => {
  try {
    const user_site_role_id =
      await prisma.um_user_site_role_permission.findFirst({
        where: {
          user_id: user_id,
          site_id: site_id,
        },
      });

    return user_site_role_id?.user_site_role_permission_id;
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.deleteNotification = async (
  notification_id,
  user_id,
  site_id,
) => {
  try {
    await prisma.$executeRaw`
      CALL delete_notification( 
        ${notification_id}::INT, 
        ${user_id}::INT, 
        ${site_id}::INT
      )
    `;

    return Promise.resolve("Notification deleted successfully");
  } catch (error) {
    console.error("Error deleting notification:", error);
    return Promise.reject(error);
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.deleteNotificationCategory = async (
  category_id,
  user_id,
  site_id,
) => {
  try {
    await prisma.$executeRaw`
      CALL delete_notification_category(
        ${category_id}::INT,
        ${user_id}::INT,
        ${site_id}::INT
      )
    `;

    return Promise.resolve("Category deleted successfully");
  } catch (error) {
    console.error("Error deleting category:", error);
    return Promise.reject(error);
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.deleteNotificationType = async (type_id, user_id, site_id) => {
  try {
    await prisma.$executeRaw`
      CALL delete_notification_type(
        ${type_id}::INT,
        ${user_id}::INT,
        ${site_id}::INT
      )
    `;

    return Promise.resolve("Type deleted successfully");
  } catch (error) {
    console.error("Error deleting type:", error);
    return Promise.reject(error);
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getAllNotifications = async (cursor, take = 10) => {
  try {
    const notifications = await prisma.um_notification_user_site.findMany({
      cursor: cursor ? { notification_id: cursor } : undefined,
      take: take || 10,
      skip: cursor ? 1 : 0,
      orderBy: {
        notification_id: "desc",
      },
    });

    const newCursor =
      notifications.length > 0
        ? notifications[notifications.length - 1].notification_id
        : null;

    return {
      notifications,
      cursor: newCursor,
    };
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getNotificationById = async (notification_id) => {
  try {
    const notification = await prisma.um_notification_user_site.findFirst({
      where: {
        notification_id: notification_id,
      },
    });

    return notification;
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getNotificationByType = async (type, cursor, take = 10) => {
  try {
    const typeData = await prisma.um_notification_type.findFirst({
      where: { type_name: type },
      select: { type_id: true }, // Select only the type_id
    });

    if (!typeData) {
      throw new Error(`Notification type '${type}' not found`);
    }

    const notifications = await prisma.um_notification_user_site.findMany({
      where: { type_id: typeData.type_id },
      cursor: cursor ? { notification_id: cursor } : undefined,
      take: take || 10,
      skip: cursor ? 1 : 0,
      orderBy: {
        notification_id: "desc",
      },
    });

    const newCursor =
      notifications.length > 0
        ? notifications[notifications.length - 1].notification_id
        : null;

    return {
      notifications,
      cursor: newCursor,
    };
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getNotificationByCategory = async (
  category,
  cursor,
  take = 10,
) => {
  try {
    const categoryData = await prisma.um_notification_category.findFirst({
      where: { category_type: category },
      select: { category_id: true }, // Select only the category_id
    });

    if (!categoryData) {
      throw new Error(`Notification category '${category}' not found`);
    }

    const notifications = await prisma.um_notification_user_site.findMany({
      where: { category_id: categoryData.category_id },
      cursor: cursor ? { notification_id: cursor } : undefined,
      take: take || 10,
      skip: cursor ? 1 : 0,
      orderBy: {
        notification_id: "desc",
      },
    });

    const newCursor =
      notifications.length > 0
        ? notifications[notifications.length - 1].notification_id
        : null;

    return {
      notifications,
      cursor: newCursor,
    };
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getNotificationByTypeCategory = async (
  type,
  category,
  cursor,
  take = 10,
) => {
  try {
    const typeData = await prisma.um_notification_type.findFirst({
      where: { type_name: type },
      select: { type_id: true }, // Select only the type_id
    });

    if (!typeData) {
      throw new Error(`Notification type '${type}' not found`);
    }

    const categoryData = await prisma.um_notification_category.findFirst({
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
      cursor: cursor ? { notification_id: cursor } : undefined,
      take: take || 10,
      skip: cursor ? 1 : 0,
      orderBy: {
        notification_id: "desc",
      },
    });

    const newCursor =
      notifications.length > 0
        ? notifications[notifications.length - 1].notification_id
        : null;

    return {
      notifications,
      cursor: newCursor,
    };
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getNotificationBySite = async (site_id, cursor, take = 10) => {
  try {
    const userPermissions = await prisma.um_user_site_role_permission.findMany({
      where: { site_id },
      select: { user_site_role_permission_id: true },
    });

    const userPermissionsIds = userPermissions.map(
      (up) => up.user_site_role_permission_id,
    );

    const notifications = await prisma.um_notification_user_site.findMany({
      where: { user_notification_id: { in: userPermissionsIds } },
      cursor: cursor ? { notification_id: cursor } : undefined,
      take: take || 10,
      skip: cursor ? 1 : 0,
      orderBy: {
        notification_id: "desc",
      },
    });

    const newCursor =
      notifications.length > 0
        ? notifications[notifications.length - 1].notification_id
        : null;

    return {
      notifications,
      cursor: newCursor,
    };
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getNotificationBySiteType = async (
  site_id,
  type,
  cursor,
  take = 10,
) => {
  try {
    const userPermissions = await prisma.um_user_site_role_permission.findMany({
      where: { site_id },
      select: { user_site_role_permission_id: true },
    });

    const userPermissionsIds = userPermissions.map(
      (up) => up.user_site_role_permission_id,
    );

    const typeData = await prisma.um_notification_type.findFirst({
      where: { type_name: type },
      select: { type_id: true }, // Select only the type_id
    });

    if (!typeData) {
      throw new Error(`Notification type '${type}' not found`);
    }

    const notifications = await prisma.um_notification_user_site.findMany({
      where: {
        user_notification_id: { in: userPermissionsIds },
        type_id: typeData.type_id,
      },
      cursor: cursor ? { notification_id: cursor } : undefined,
      take: take || 10,
      skip: cursor ? 1 : 0,
      orderBy: {
        notification_id: "desc",
      },
    });

    const newCursor =
      notifications.length > 0
        ? notifications[notifications.length - 1].notification_id
        : null;

    return {
      notifications,
      cursor: newCursor,
    };
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getNotificationBySiteCategory = async (
  site_id,
  category,
  cursor,
  take = 10,
) => {
  try {
    const userPermissions = await prisma.um_user_site_role_permission.findMany({
      where: { site_id },
      select: { user_site_role_permission_id: true },
    });

    const userPermissionsIds = userPermissions.map(
      (up) => up.user_site_role_permission_id,
    );

    const categoryData = await prisma.um_notification_category.findFirst({
      where: { category_type: category },
      select: { category_id: true }, // Select only the category_id
    });

    if (!categoryData) {
      throw new Error(`Notification category '${category}' not found`);
    }

    const notifications = await prisma.um_notification_user_site.findMany({
      where: {
        user_notification_id: { in: userPermissionsIds },
        category_id: categoryData.category_id,
      },
      cursor: cursor ? { notification_id: cursor } : undefined,
      take: take || 10,
      skip: cursor ? 1 : 0,
      orderBy: {
        notification_id: "desc",
      },
    });

    const newCursor =
      notifications.length > 0
        ? notifications[notifications.length - 1].notification_id
        : null;

    return {
      notifications,
      cursor: newCursor,
    };
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

module.exports.getNotificationBySiteTypeCategory = async (
  site_id,
  type,
  category,
  cursor,
  take,
) => {
  try {
    const userPermissions = await prisma.um_user_site_role_permission.findMany({
      where: { site_id },
      select: { user_site_role_permission_id: true },
    });

    const userPermissionsIds = userPermissions.map(
      (up) => up.user_site_role_permission_id,
    );

    console.log("type prisma");
    const typeData = await prisma.um_notification_type.findFirst({
      where: { type_name: type },
      select: { type_id: true },
    });
    console.log("type_id in model: " + typeData.type_id);
    
    if (!typeData) {
      throw new Error(`Notification type '${type}' not found`);
    }
    console.log("category prisma");
    const categoryData = await prisma.um_notification_category.findFirst({
      where: { category_name: category },
      select: { category_id: true },
    });

    if (!categoryData) {
      throw new Error(`Notification category '${category}' not found`);
    }
    
    console.log("category_id in model: " + categoryData.category_id);
    const notifications = await prisma.um_notification_user_site.findMany({
      where: {
        user_notification_id: { in: userPermissionsIds },
        type_id: typeData.type_id,
        category_id: categoryData.category_id,
      },
      cursor: cursor ? { notification_id: cursor } : undefined,
      take: take || 10,
      skip: cursor ? 1 : 0,
      orderBy: {
        notification_id: "desc",
      },
    });

    const newCursor =
      notifications.length > 0
        ? notifications[notifications.length - 1].notification_id
        : null;

    return {
      notifications,
      cursor: newCursor,
    };
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};
