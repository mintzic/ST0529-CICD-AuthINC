require('dotenv').config();
const prisma = require('../../../models/prisma');
const validator = require('validator');
const { sendRecoveryEmail } = require('../../../controllers/mailController');
const decryptData = require('../../../lib/decryptData');
const fetchUserDataFromRelatedTables = require('../../../lib/recursiveFetch');

module.exports.recoveryEmailTask = async (task) => {
  let { um_task, record_id, payload, user_id } = task;
  payload = await decryptData(payload[0], process.env.SECRET_KEY);

  const user = await prisma.um_user.findFirst({
    where: { user_id: user_id },
    select: { email: true },
  });

  if (!user) {
    return Promise.reject('User not found');
  }

  const defaultEmailContent = {
    subject: 'Password Recovery 🌱',
    text: 'You have requested to recover your password.',
    html: {
      header: 'Password Recovery',
      greeting: `Dear ${user.email},`,
      body: `
          <p>You requested a password recovery. Please click the link below to reset your password:</p>
        `,
      URL: payload.content,
      footer: 'Thank you for using AuthINC',
      credits: 'Powered by AuthINC',
    },
  };

  if (typeof payload.data[0] === 'string') {
    await recoveryByEmail();
  } else if (user_id !== null || record_id !== null) {
    await recoveryById();
  } else {
    return Promise.reject('Invalid data');
  }

  async function recoveryById() {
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

      console.log('Email send: ', email, payload);

      await sendRecoveryEmail(email, defaultEmailContent, (error, info) => {
        if (error) {
          throw error;
        } else {
          console.log('Recovery email sent: ' + info.response);
        }
      });
    } catch (error) {
      console.error(error);
      return Promise.reject('Error in recoveryEmailTask');
    }
  }

  async function recoveryByEmail() {
    try {
      const email = payload.data[0];

      if (!validator.isEmail(email)) {
        return Promise.reject('Invalid email address');
      }

      console.log('Email sent: ', email, payload);

      await sendRecoveryEmail(email, defaultEmailContent, (error, info) => {
        if (error) {
          throw error;
        } else {
          console.log('Recovery email sent: ' + info.response);
        }
      });
    } catch (error) {
      console.error(error);
      return Promise.reject('Error in recoveryEmailTask');
    }
  }
};
