require('dotenv').config();
const prisma = require('../../../models/prisma');
const { sendRecoveryEmail } = require('../../../controllers/mailController');
const { generateResetPasswordToken } = require('../../../middleware/jwtMiddleware');
const decryptData = require('../../../lib/decryptData');

module.exports.recoveryEmailTask = async (task) => {
  let { payload, user_id } = task;
  payload = await decryptData(payload[0], process.env.SECRET_KEY);

  try {
    const user = await prisma.um_user.findFirst({
      where: { user_id: user_id },
      select: { email: true },
    });

    if (!user) {
      return Promise.reject('User not found');
    }

    const token = generateResetPasswordToken(user_id, payload.siteId);
    const recoveryEmailContent = {
      subject: 'Password Recovery Request',
      text: 'You have requested to recover your password.',
      html: {
        header: 'Password Recovery',
        greeting: `Dear ${user.email},`,
        body: `
          <p>You requested a password recovery. Please click the link below to reset your password:</p>
          <a href="${process.env.FRONTEND_URL}/reset-password?token=${token}">Reset Password</a>
        `,
        footer: 'Thank you for using AuthINC',
        credits: 'Powered by AuthINC',
      },
    };

    await sendRecoveryEmail(user.email, recoveryEmailContent, (error, info) => {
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
};