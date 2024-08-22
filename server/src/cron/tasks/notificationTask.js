require("dotenv").config();
const { createNotification } = require("../../controllers/notificationController");
const { getUserSiteRoleId, getUserSiteRoleIdForAdmin } = require("../../models/notification");
const { decryptData } = require("../../utils/decryptData");

module.exports.notificationTask = async (task) => {
  let { um_task, record_id, payload, user_id } = task;
  payload = await decryptData(payload[0], process.env.SECRET_KEY);

  try {
    const user_site_role_permission_id =
      (await getUserSiteRoleId(user_id, payload.siteId)) || (await getUserSiteRoleIdForAdmin(user_id));
    console.log("User site role permission id", user_site_role_permission_id);

    console.log("The whole task", task);
    console.log("Notification task", [
      user_site_role_permission_id,
      um_task?.task_by_user,
      payload.siteId,
      payload.others.type,
      payload.content,
      payload.others.category,
    ]);

    await createNotification(
      user_site_role_permission_id,
      um_task?.task_by_user,
      payload.siteId,
      payload.others.type,
      payload.content,
      payload.others.category
    );
  } catch (error) {
    console.error(error);
    return Promise.reject("Error in notificationTask");
  }
};
