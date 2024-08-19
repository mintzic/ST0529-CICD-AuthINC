require("dotenv").config();
const prisma = require("../../models/prisma");
const validator = require("validator");
const { sendAlert } = require("../../controllers/mailController");
const { decryptData } = require("../../utils/decryptData");

module.exports.sendAlertTask = async (task) => {
  let { um_task, record_id, payload, user_id } = task;
  payload = await decryptData(payload[0], process.env.SECRET_KEY);

  const defaultEmailContent = {
    subject: "Suspicious Activity Detected 🚨",
    text: "We have detected some suspicious activities on your account",
    html: {
      header: "Suspicious Activity Detected",
      greeting: "Dear User,",
      body: `<p>
          We have detected some suspicious activities with your account that require your immediate attention. It appears that there have
          been multiple login attempts or changes to your account that were not initiated by you.
        </p>
        <p>If you did not authorize these activities, we strongly recommend that you secure your account immediately.</p>
        <p>You can review the recent activities and take action by clicking the button below:</p>`,
      URL: payload.content,
      footer: "<p>Best regards,<br />Auth Team</p>",
      credits: "<p>&copy; 2024 Your Company. All rights reserved.</p>",
    },
  };

  try {
    let email;

    if (um_task.table_name && um_task.pk_name) {
      const primaryKeyValue = record_id === null ? user_id : record_id;
      const data = await fetchUserDataFromRelatedTables(
        um_task.table_name,
        um_task.pk_name,
        primaryKeyValue,
      );
      email = data[0].email;
    } else if (user_id !== null) {
      const user = await prisma.um_user.findFirst({
        where: { user_id: user_id },
        select: { email: true },
      });
      email = user?.email;
    } else {
      return Promise.reject("Invalid data");
    }

    if (!validator.isEmail(email)) {
      throw new Error("Invaild Email");
    }

    console.log("Email sent: ", email, payload);

    await sendAlert(email, defaultEmailContent, (error, info) => {
      if (error) {
        throw error;
      } else {
        console.log("Email sent: " + info.response);
      }
    });
  } catch (error) {
    console.error(error);
    return Promise.reject("Error in resetPwdById");
  }
};
