const {
  createNotification,
} = require("../../controllers/notificationController");
const { getUserSiteRoleId } = require("../../models/notification");

module.exports.notificationTask = async (task) => {
  const { um_task, record_id, payload, user_id } = task;

  try {
    const user_site_role_permission_id = await getUserSiteRoleId(
      user_id,
      payload.siteId,
    );

    // console.log("Notification task", user_site_role_permission_id, payload);

    await createNotification(
      user_site_role_permission_id,
      um_task.task_by_user,
      payload.siteId,
      payload.others.type,
      payload.content,
      payload.others.category,
    );
  } catch (error) {
    console.error(error);
    return Promise.reject("Error in notificationTask");
  }
};
