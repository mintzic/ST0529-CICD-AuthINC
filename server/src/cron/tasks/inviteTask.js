require("dotenv").config();
const prisma = require("../../models/prisma");
const validator = require("validator");
const { sendInvite } = require("../../controllers/mailController");
const fetchUserDataFromRelatedTables = require("../recursiveFetch");
const { decryptData } = require("../../utils/decryptData");

module.exports.inviteTask = async (task) => {
  let { um_task, record_id, payload, user_id } = task;
  payload = await decryptData(payload[0], process.env.SECRET_KEY);

  const site = await prisma.um_site.findFirst({
    where: { site_id: payload.siteId },
    select: { site_name: true },
  });

  const defaultEmailContent = {
    subject: payload.data[0].subject || "AuthINC Invitation 🌱",
    text: payload.data[0].text || "You have been invited to join our platform",
    html: {
      header:
        payload.data[0].header || `Welcome to ${site?.site_name || "Our Site"}`,
      greeting: "Dear Sir/Madam,",
      body:
        payload.data[0].body ||
        `<p style="line-height: 140%">You have been invited to ${site?.site_name || "Our Site"}.</p>
        <p style="line-height: 140%">Please click the link below to join</p>`,
      URL: payload.content,
      footer: payload.data[0].footer || "Thank you for choosing AuthINC",
      credits: "Powered by AuthINC",
    },
  };

  if (typeof payload.data[0] === "object") {
    await sendByEmail();
  } else if (user_id !== null || record_id !== null) {
    await sendById();
  } else {
    return Promise.reject("Invalid data");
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

      console.log("Email sent: ", email, payload);

      await sendInvite(email, defaultEmailContent, (error, info) => {
        if (error) {
          throw error;
        } else {
          console.log("Email sent: " + info.response);
        }
      });
    } catch (error) {
      console.error(error);
      return Promise.reject("Error in verifyById");
    }
  }

  async function sendByEmail() {
    try {
      const email = payload.data[0].email;

      if (!validator.isEmail(email)) {
        return Promise.reject("Invalid email address");
      }

      console.log("Email sent: ", email, payload);

      await sendInvite(email, defaultEmailContent, (error, info) => {
        if (error) {
          throw error;
        } else {
          console.log("Email sent: " + info.response);
        }
      });
    } catch (error) {
      return Promise.reject("Error in verifyByEmail");
    }
  }
};
