const prisma = require("./prisma");

module.exports.getRolePermissionByUserId = async (data) => {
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