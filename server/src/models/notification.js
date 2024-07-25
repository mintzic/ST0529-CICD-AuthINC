const prisma = require('./prisma');

// -------------------- CREATE NOTIFICATION -------------------- //
// module.exports. = async function (taskId, statusId) {
//     return prisma.um_task_queue
//       .update({
//         where: { task_id: taskId },
//         data: { status_id: statusId },
//       })
//       .then(function (result) {
//         console.log("Task Queue updated", result);
//       })
//       .catch(function (error) {
//         throw error;
//       })
//       .finally(() => {
//         prisma.$disconnect();
//       });
//   };

// -------------------- GET ALL NOTIFICATION -------------------- //
module.exports.getAllNotificationModel = async function () {
    return prisma.um_user_notification
      .findMany({
      })
      .then(function (result) {
        console.log("Notification Successfully Retrieved", result);
      })
      .catch(function (error) {
        throw error;
      })
      .finally(() => {
        prisma.$disconnect();
      });
  };

// -------------------- GET NOTIFICATION BY ID -------------------- //
module.exports.getNotificationByIdModel = async function (notificationId) {
    return prisma.um_user_notification
      .findFirst({
        where: { notification_id: notificationId }
      })
      .then(function (result) {
        console.log("Notification Successfully Retrieved", result);
      })
      .catch(function (error) {
        throw error;
      })
      .finally(() => {
        prisma.$disconnect();
      });
  };

// -------------------- GET NOTIFICATION BY TYPE -------------------- //
module.exports.getNotificationByTypeModel = async function (notificationType) {
    return prisma.um_user_notification
      .findMany({
        where: { type: notificationType }
      })
      .then(function (result) {
        console.log("Notification Successfully Retrieved", result);
      })
      .catch(function (error) {
        throw error;
      })
      .finally(() => {
        prisma.$disconnect();
      });
  };

// -------------------- GET NOTIFICATION BY CATEGORY -------------------- //
module.exports.getNotificationByCategoryModel = async function (notificationCategory) {
    return prisma.um_user_notification
      .findMany({
        where: { category: notificationCategory },
      })
      .then(function (result) {
        console.log("Notification Retrieved Successfully", result);
      })
      .catch(function (error) {
        throw error;
      })
      .finally(() => {
        prisma.$disconnect();
      });
  };

// -------------------- DELETE NOTIFICATION BY ID -------------------- //
module.exports.deleteNotificationByIdModel = async function (notificationId) {
    return prisma.um_user_notification
      .delete({
        where: { notification_id: notificationId }
      })
      .then(function (result) {
        console.log("Notification Deleted Successfully", result);
      })
      .catch(function (error) {
        throw error;
      })
      .finally(() => {
        prisma.$disconnect();
      });
  };

//  -------------------- UPDATE NOTIFICATION BY ID  -------------------- //
module.exports.updateNotificationByIdModel = async function (notificationId, notificationMessage) {
    return prisma.um_user_notification
      .update({
        where: { notification_id: notificationId },
        data: { content: notificationMessage },
      })
      .then(function (result) {
        console.log("Notification Content updated", result);
      })
      .catch(function (error) {
        throw error;
      })
      .finally(() => {
        prisma.$disconnect();
      });
  };