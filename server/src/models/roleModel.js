const prisma = require('./prisma');

// Role keywords to check for admin privileges
const ADMIN_KEYWORDS = Object.freeze({
  ADMIN: 'admin',
  OWNER: 'owner',
  SUPER: 'super',
  MANAGER: 'manager',
});

/**
 * Custom error class for role-related errors
 */
class RoleError extends Error {
  constructor(message, code = 'ROLE_ERROR') {
    super(message);
    this.name = 'RoleError';
    this.code = code;
  }
}

/**
 * Validates and parses ID inputs
 * @param {string|number} id - The ID to validate
 * @param {string} fieldName - Name of the field for error messages
 * @returns {number} Parsed ID
 * @throws {RoleError} If ID is invalid
 */
const validateId = (id, fieldName) => {
  const parsedId = parseInt(id);
  if (isNaN(parsedId) || parsedId <= 0) {
    throw new RoleError(`Invalid ${fieldName}: ${id}`, 'INVALID_ID');
  }
  return parsedId;
};

/**
 * Checks if a role name contains any administrative keywords
 * @param {string} roleName - The role name to check
 * @returns {boolean} Whether the role has admin privileges
 */
const hasAdminPrivileges = (roleName) => {
  console.log(roleName);
  if (!roleName) return false;
  const lowercaseRole = roleName.toLowerCase();
  const adminPrivileges = Object.values(ADMIN_KEYWORDS).some((keyword) => lowercaseRole.includes(keyword));
  console.log(adminPrivileges);

  return adminPrivileges;
};

/**
 * Checks if a user has admin permissions for a site
 * @param {string|number} userId - User ID to check
 * @param {string|number} [siteId] - Optional site ID to check permissions for
 * @returns {Promise<boolean>} Whether user has admin permissions
 * @throws {RoleError} If there's an error checking permissions
 */
const getRolePermissionByUserId = async (userId, siteId = null) => {
  try {
    const parsedUserId = validateId(userId, 'user_id');
    const parsedSiteId = siteId ? validateId(siteId, 'site_id') : undefined;

    const rolePermission = await prisma.um_user_site_role_permission.findFirst({
      where: {
        user_id: parsedUserId,
        site_id: parsedSiteId,
      },
      include: {
        um_role_permission: {
          include: {
            um_role: true,
          },
        },
      },
    });

    if (!rolePermission?.um_role_permission?.um_role?.role_name) {
      return false;
    }

    return hasAdminPrivileges(rolePermission.um_role_permission.um_role.role_name);
  } catch (error) {
    if (error instanceof RoleError) {
      throw error;
    }
    throw new RoleError(`Error checking role permissions: ${error.message}`, 'PERMISSION_CHECK_ERROR');
  }
};

/**
 * Gets a user's role permission details for a specific site
 * @param {{site_id: string|number, user_id: string|number}} data - Input data
 * @returns {Promise<{user_site_role_permission_id: number, role_permission_id: number}|null>}
 * @throws {RoleError} If there's an error fetching role permissions
 */
const getUserRolePermissionByUserId = async (data) => {
  try {
    if (!data?.site_id || !data?.user_id) {
      throw new RoleError('Missing required parameters: site_id and user_id', 'MISSING_PARAMS');
    }

    const parsedUserId = validateId(data.user_id, 'user_id');
    const parsedSiteId = validateId(data.site_id, 'site_id');

    const rolePermission = await prisma.um_user_site_role_permission.findFirst({
      where: {
        user_id: parsedUserId,
        site_id: parsedSiteId,
      },
      select: {
        user_site_role_permission_id: true,
        role_permission_id: true,
      },
    });

    return rolePermission || null;
  } catch (error) {
    if (error instanceof RoleError) {
      throw error;
    }
    throw new RoleError(`Error fetching role permissions: ${error.message}`, 'FETCH_PERMISSION_ERROR');
  }
};

module.exports = {
  getRolePermissionByUserId,
  getUserRolePermissionByUserId,
  ADMIN_KEYWORDS,
  RoleError,
  // Exported for testing purposes
  hasAdminPrivileges,
};
