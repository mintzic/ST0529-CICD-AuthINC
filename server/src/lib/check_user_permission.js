const prisma = require('../models/prisma');

/**
 * Checks if a user has the specified permissions for a given site.
 *
 * @param {number} userId - The ID of the user.
 * @param {number} siteId - The ID of the site.
 * @param {string[]} permission_array - An array of permissions to check (e.g., 'read', 'create', 'update', 'delete').
 * @param {string[]} [role_patterns=['superadmin', 'admin', 'manager']] - An array of role patterns to check against.
 * @param {string} [check_mode='ALL'] - The mode to check permissions ('ALL' or 'ANY').
 * @returns {Promise<boolean>} - Returns a promise that resolves to a boolean indicating whether the user has the specified permissions.
 * @throws {Error} - Throws an error if invalid permissions or check_mode are provided.
 */
async function checkUserPermission(
  userId,
  siteId,
  permission_array,
  role_patterns = ['superadmin', 'admin', 'manager'],
  check_mode = 'ALL'
) {
  // Validate permissions
  const validPermissions = ['read', 'create', 'update', 'delete'];
  const invalidPermissions = permission_array.filter((p) => !validPermissions.includes(p.toLowerCase()));

  if (invalidPermissions.length > 0) {
    throw new Error(
      `Invalid permissions: ${invalidPermissions.join(', ')}. ` + `Must be one of: ${validPermissions.join(', ')}`
    );
  }

  // Validate check_mode
  if (!['ALL', 'ANY'].includes(check_mode.toUpperCase())) {
    throw new Error('Invalid check_mode. Must be either ALL or ANY');
  }

  const result = await prisma.$executeRaw`
        SELECT check_user_permission(
            ${userId}::INTEGER,
            ${siteId}::INTEGER,
            ${permission_array}::TEXT[],
            ${role_patterns}::TEXT[],
            ${check_mode}::TEXT
        );
    `;
  return result[0]?.check_user_permission || false;
}

module.exports = checkUserPermission;
