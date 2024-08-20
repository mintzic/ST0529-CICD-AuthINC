const prisma = require("./prisma");

module.exports.getRolePermissionByUserId = async (user_id, site_id) => {
  try {
    const getRolePermission =
      await prisma.um_user_site_role_permission.findFirst({
        where: {
          user_id: parseInt(user_id),
          site_id: site_id ? site_id : undefined,
        },
        include: {
          um_role_permission: true,
        },
      });

    if (!getRolePermission) {
      return false;
    }

    const isAdmin = await prisma.um_role.findFirst({
      where: {
        role_id: getRolePermission.um_role_permission.role_id,
      },
    });

    if (!isAdmin) {
      return false;
    }

    return [
      "User_SuperAdmin",
      "User_SiteOwner",
      "User_SiteAdmin",
      "User_SiteManager",
    ].some((role) => isAdmin.role_name.includes(role));
  } catch (error) {
    console.error("Error getting user role:", error);
    throw error;
  }
};

module.exports.getUserRolePermissionByUserId = async (data) => {
    const {site_id, user_id} = data;
    try{
        const getRolePermission = await prisma.um_user_site_role_permission.findFirst({
            where: {
                user_id : parseInt(user_id),
                site_id: parseInt(site_id),
            },
            select: {
                user_site_role_permission_id : true,
                role_permission_id : true,
            }
        });

        if (!getRolePermission) {
            return null;
        }

        return getRolePermission;
    } catch (error) {
        console.error('Error getting user role:', error);
        throw error;
    }
}

