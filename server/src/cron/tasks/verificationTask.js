require("dotenv").config();
const prisma = require("../../models/prisma");
const validator = require("validator");
const { sendVerification } = require("../../controllers/mailController");
const fetchUserDataFromRelatedTables = require("../recursiveFetch");
const { decryptData } = require("../../utils/decryptData");

module.exports.verifyTask = async (task) => {
  let { um_task, record_id, payload, user_id } = task;
  payload = await decryptData(payload[0], process.env.SECRET_KEY);

  const site = await prisma.um_site.findFirst({
    where: { site_id: payload.siteId },
    select: { site_name: true },
  });

  const defaultEmailContent = {
    subject: "AuthINC Verification 🌱",
    text: "Please verify your email address",
    html: {
      header: `Verify your email for ${site?.site_name || "Your Site"}`,
      greeting: "Dear Sir/Madam,",
      body: `
        <p style="line-height: 140%">
          You have requested to verify your email address for ${
            site?.site_name || "this site"
          }. Please click the link below to verify your email address.
        </p>`,
      URL: payload.content,
      footer: "Thank you for choosing AuthINC",
      credits: "Powered by AuthINC",
    },
  };

  if (typeof payload.data[0] === "string") {
    await verifyByEmail();
  } else if (user_id !== null || record_id !== null) {
    await verifyById();
  } else {
    return Promise.reject("Invalid data");
  }

  async function verifyById() {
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

      await sendVerification(email, defaultEmailContent, (error, info) => {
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

  async function verifyByEmail() {
    try {
      const email = payload.data[0];

      if (!validator.isEmail(email)) {
        return Promise.reject("Invalid email address");
      }

      console.log("Email sent: ", email, payload);

      await sendVerification(email, defaultEmailContent, (error, info) => {
        if (error) {
          throw error;
        } else {
          console.log("Email sent: " + info.response);
        }
      });
    } catch (error) {
      console.error(error);
      return Promise.reject("Error in verifyByEmail");
    }
  }
};
