require("dotenv").config();
const prisma = require("../../models/prisma");
const validator = require("validator");
const { sendEmail } = require("../../controllers/mailController");
const fetchUserDataFromRelatedTables = require("../recursiveFetch");
const { decryptData } = require("../../utils/decryptData");

module.exports.sendEmailTask = async (task) => {
  let { um_task, record_id, payload, user_id } = task;
  payload = await decryptData(payload[0], process.env.SECRET_KEY);

  const sender = await prisma.um_user.findFirst({
    where: { user_id: um_task.task_by_user },
    select: { email: true },
  });

  if (typeof payload.data[0] === "string") {
    await sendByEmail();
  } else if (user_id !== null || record_id !== null) {
    await sendById();
  } else {
    return Promise.reject("Invalid data");
  }

  async function sendByEmail() {
    try {
      const email = payload.data[0];

      if (!validator.isEmail(email)) {
        return Promise.reject("Invalid email address");
      }

      const modified_payload = {
        from: sender.email,
        subject: payload.others.subject || null,
        text: payload.others.text || payload.content,
        html: payload.content,
      };

      console.log("Email sent: ", email, modified_payload);

      await sendEmail(email, modified_payload, (error, info) => {
        if (error) {
          throw error;
        } else {
          console.log("Email sent: " + info.response);
        }
      });
    } catch (error) {
      console.error(error);
      return Promise.reject("Error in sendByEmail");
    }
  }

  async function sendById() {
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

      const modified_payload = {
        from: sender.email,
        subject: payload.others.subject || null,
        text: payload.others.text || payload.content,
        html: payload.content,
      };

      console.log("Email sent: ", email, modified_payload);

      await sendEmail(email, modified_payload, (error, info) => {
        if (error) {
          throw error;
        } else {
          console.log("Email sent: " + info.response);
        }
      });
    } catch (error) {
      console.error(error);
      return Promise.reject("Error in sendById");
    }
  }
};
