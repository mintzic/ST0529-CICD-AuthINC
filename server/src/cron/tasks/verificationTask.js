const prisma = require("../../models/prisma");
const validator = require("validator");
const { sendVerification } = require("../../controllers/mailController");
const fetchUserDataFromRelatedTables = require("../recursiveFetch");

module.exports.verifyTask = async (task) => {
  const { um_task, record_id, payload, user_id } = task;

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
        const data = await fetchUserDataFromRelatedTables(um_task.table_name, um_task.pk_name, primaryKeyValue);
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

      const site = await prisma.um_site.findFirst({
        where: { site_id: payload.siteId },
        select: { site_name: true },
      });

      const modified_payload = {
        site: site?.site_name,
        ...payload,
      };

      // console.log("Email sent: ", email, modified_payload);

      await sendVerification(email, modified_payload, (error, info) => {
        if (error) {
          console.error(error);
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

      const site = await prisma.um_site.findFirst({
        where: { site_id: payload.siteId },
        select: { site_name: true },
      });

      const modified_payload = {
        site: site?.site_name,
        ...payload,
      };

      // console.log("Email sent: ", email, modified_payload);

      await sendVerification(email, modified_payload, (error, info) => {
        if (error) {
          console.error(error);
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
