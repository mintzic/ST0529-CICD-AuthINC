const prisma = require('../models/prisma');

/**
 * Checks if a user has the required permissions for a specific site.
 *
 * @param {number} userId - The ID of the user.
 * @param {number} siteId - The ID of the site.
 * @param {string[]} permissionArray - Array of permissions to check (e.g., 'read', 'create', 'update', 'delete').
 * @param {string[]} rolePatterns - Array of role patterns to check against.
 * @param {string} checkMode - The mode of checking permissions ('ALL' or 'ANY').
 * @returns {Promise<boolean>} - Returns true if the user has the required permissions.
 */
async function checkUserPermission(
  userId,
  siteId,
  permissionArray = [],
  rolePatterns = ['superadmin', 'admin', 'manager'],
  checkMode = 'ALL'
) {
  try {
    // Validate permissions if provided
    if (permissionArray.length > 0) {
      const validPermissions = ['read', 'create', 'update', 'delete'];
      const invalidPermissions = permissionArray.filter((p) => !validPermissions.includes(p.toLowerCase()));
      if (invalidPermissions.length > 0) {
        throw new Error(
          `Invalid permissions: ${invalidPermissions.join(', ')}. Must be one of: ${validPermissions.join(', ')}`
        );
      }
    }

    // Validate check mode
    if (!['ALL', 'ANY'].includes(checkMode.toUpperCase())) {
      throw new Error('Invalid check mode. Must be either ALL or ANY');
    }

    // Call the SQL function
    const result = await prisma.$queryRaw`
      SELECT check_user_permission(
        ${userId}::INT,
        ${siteId}::INT,
        ${permissionArray}::TEXT[],
        ${rolePatterns}::TEXT[],
        ${checkMode}::TEXT
      ) as has_permission
    `;

    return result[0]?.has_permission || false;
  } catch (error) {
    console.error('Error in checkUserPermission:', error);
    throw error;
  }
}

module.exports = checkUserPermission;
