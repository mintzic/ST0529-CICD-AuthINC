const roleModel = require("../models/roleModel");

module.exports.checkAdmin = async (req, res, next) => {
  try {
    const user_id = res.locals.user_id;
    const site_id = res.locals.site_id;
    const result = await roleModel.getRolePermissionByUserId(user_id, site_id);

    console.log("result:", result);
    if (!result) {
      return res.status(404).json({ message: "User Not Found" });
    } else {
      if (result.role_permission_id !== 1) {
        return res.status(401).json({ message: "Unauthorized" });
      } else {
        next();
      }
    }
  } catch (error) {
    console.error("Error checking super admin:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

