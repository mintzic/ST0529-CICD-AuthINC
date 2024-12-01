const prisma = require('../models/prisma');

module.exports.findUserSession = async (token) => {
  try {
    const session = await prisma.um_session.findFirst({
      where: {
        refresh_token: token,
      },
    });

    return session;
  } catch (error) {
    console.error('Error finding session:', error);
    return null;
  }
};
