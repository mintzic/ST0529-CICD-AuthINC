require('dotenv').config();
const prisma = require('../../../models/prisma');
const validator = require('validator');
const { sendResetPassword } = require('../../../controllers/mailController');
const fetchUserDataFromRelatedTables = require('../../../lib/recursiveFetch');
const { decryptData } = require('../../../lib/decryptData');

module.exports.resetPasswdTask = async (task) => {
  let { um_task, record_id, payload, user_id } = task;
  payload = await decryptData(payload[0], process.env.SECRET_KEY);

  const userSiteRolePermission = await prisma.um_user_site_role_permission.findFirst({
    where: { user_id: user_id, site_id: payload.siteId },
  });

  const profile = await prisma.um_user_profile.findFirst({
    where: {
      user_site_role_permission_id: userSiteRolePermission?.id,
    },
    select: { profile_name: true },
  });

  const site = await prisma.um_site.findFirst({
    where: { site_id: payload.siteId },
    select: { site_name: true },
  });

  const defaultEmailContent = {
    subject: 'AuthINC Password Reset 🌱',
    text: 'You have requested to reset your password',
    html: {
      header: `Reset your password for ${site?.site_name || 'Your Site'}`,
      greeting: `Dear ${profile?.profile_name || 'Sir/Madam'},`,
      body: `
        <p style="line-height: 140%">
          We received a request to reset the password for your ${
            site?.site_name || 'site'
          } account associated with this email
          address. If you made this request, please follow the instructions below to reset your password. If you
          did not request a password reset, please ignore this email.
        </p>`,
      URL: payload.content,
      footer: 'Thank you for choosing AuthINC',
      credits: 'Powered by AuthINC',
    },
  };

  if (typeof payload.data[0] === 'string') {
    await resetPwdByEmail();
  } else if (user_id !== null || record_id !== null) {
    await resetPwdById();
  } else {
    return Promise.reject('Invalid data');
  }

  async function resetPwdById() {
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
        return Promise.reject('Invalid data');
      }

      console.log('Email sent: ', email, payload);

      await sendResetPassword(email, defaultEmailContent, (error, info) => {
        if (error) {
          throw error;
        } else {
          console.log('Email sent: ' + info.response);
        }
      });
    } catch (error) {
      console.error(error);
      return Promise.reject('Error in resetPwdById');
    }
  }

  async function resetPwdByEmail() {
    try {
      const email = payload.data[0];

      if (!validator.isEmail(email)) {
        return Promise.reject('Invalid email address');
      }

      console.log('Email sent: ', email, payload);

      await sendResetPassword(email, defaultEmailContent, (error, info) => {
        if (error) {
          throw error;
        } else {
          console.log('Email sent: ' + info.response);
        }
      });
    } catch (error) {
      console.error(error);
      return Promise.reject('Error in resetPwdByEmail');
    }
  }
};
