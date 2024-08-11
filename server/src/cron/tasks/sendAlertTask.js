const prisma = require("../../models/prisma");
const validator = require("validator");
const { sendAlert } = require("../../controllers/mailController");

module.exports.sendAlertTask = async (task) => {
  const { um_task, record_id, payload, user_id } = task;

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
      footer: "Thank you for choosing AuthINC",
      credits: "Powered by AuthINC",
    },
  };
};
