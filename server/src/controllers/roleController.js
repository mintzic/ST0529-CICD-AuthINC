const roleModel = require('../models/roleModel');

/**
 * Middleware to check if user has admin privileges
 */
const checkAdmin = async (req, res, next) => {
  try {
    const userId = res.locals.user_id;
    const siteId = req.query.site_id;

    if (!userId) {
      return res.status(400).json({
        message: 'User ID is required',
        isAdmin: false,
      });
    }

    const isAdmin = await roleModel.getRolePermissionByUserId(userId, siteId);

    if (!isAdmin) {
      return res.status(403).json({
        message: 'User Not Admin',
        isAdmin: false,
      });
    }

    next();
  } catch (error) {
    console.error('Error checking admin:', error);
    return res.status(500).json({
      message: 'Internal server error',
      isAdmin: false,
    });
  }
};

/**
 * Endpoint to get admin status result
 */
const getResult = async (req, res) => {
  res.status(200).json({ isAdmin: true });
};

/**
 * Middleware to check if user is a super admin
 */
const checkSuperAdmin = async (req, res, next) => {
  try {
    const userId = res.locals.user_id;

    if (!userId) {
      return res.status(400).json({
        message: 'User ID is required',
      });
    }

    const result = await roleModel.getUserRolePermissionByUserId({
      site_id: 1,
      user_id: userId,
    });

    if (!result) {
      return res.status(404).json({
        message: 'User Not Found',
      });
    }

    if (result.role_permission_id !== 1) {
      return res.status(403).json({
        message: 'Unauthorized',
      });
    }

    next();
  } catch (error) {
    console.error('Error checking super admin:', error);
    return res.status(500).json({
      message: 'Internal server error',
    });
  }
};

module.exports = {
  checkAdmin,
  getResult,
  checkSuperAdmin,
};
