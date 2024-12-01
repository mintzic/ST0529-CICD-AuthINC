const prisma = require('../models/prisma');

module.exports.findUserSession = async (userId, siteId) => {
  console.log('Finding session with params:', { userId, siteId });
  const session = await prisma.um_session.findFirst({
      where: {
        user_id: userId,
        site_id: siteId
      },
      include: {
        um_site: true,
        um_user: true,
      },
    });
  console.log('Found session:', session);
  return session;
};