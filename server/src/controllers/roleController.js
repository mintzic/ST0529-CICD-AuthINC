const roleModel = require("../models/roleModel");

module.exports.checkAdmin = async (req, res, next) => {
try {  
    const user_id = res.locals.user_id;
    const temp_site_id = res.locals.site_id;
    const result = await roleModel.getRolePermissionByUserId({
      site_id: 1,
      user_id,
    });

    console.log("result:", result);
    if(!result) {
        return res.status(404).json({ message: "User Not Found" });
    } else {
      if (result.role_permission_id !== 1) {
        return res.status(401).json({ message: "Unauthorized" });
      } else{
        next();
      }
    }

  } catch (error) {
    console.error("Error checking super admin:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

module.exports.checkSuperAdmin = async (req, res, next) => {;
  try {  
    const user_id = res.locals.user_id;
    const temp_site_id = res.locals.site_id;
    const result = await roleModel.getUserRolePermissionByUserId({
      site_id: 1,
      user_id,
    });

    console.log("result:", result);
    if(!result) {
        return res.status(404).json({ message: "User Not Found" });
    } else {
      if (result.role_permission_id !== 1) {
        return res.status(401).json({ message: "Unauthorized" });
      } else{
        next();
      }
    }

  } catch (error) {
    console.error("Error checking super admin:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
