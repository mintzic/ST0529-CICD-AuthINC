require('dotenv').config();
// const prisma = require('../../../models/prisma');
const validator = require('validator');
const { sendCustomEmail } = require('../../../controllers/mailController');
const decryptData = require('../../../lib/decryptData');

module.exports.sendCustomTask = async (task) => {
  // console.log(task);

  let { payload } = task;
  payload = await decryptData(payload[0], process.env.SECRET_KEY);

  console.log('Payload:', payload);

  if (typeof payload.data[0] === 'string') {
    await sendByEmail(payload.data[0], payload.template, payload.content);
  } else {
    return Promise.reject('Invalid data');
  }
};

async function sendByEmail(email, template, subject) {
  try {
    if (!validator.isEmail(email)) {
      return Promise.reject('Invalid email address');
    }

    console.log('Sending email to:', email);
    await sendCustomEmail(email, template, subject, (error, info) => {
      if (error) {
        throw error;
      } else {
        console.log('Email sent: ' + info.response);
      }
    });
  } catch (error) {
    return Promise.reject('Error in sendByEmail');
  }
}
