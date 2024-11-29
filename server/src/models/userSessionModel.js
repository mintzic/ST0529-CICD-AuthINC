const prisma = require('../models/prisma');

module.exports.findUserSession = async (userId, siteId, refreshToken) => {
    return await prisma.um_session.findFirst({
        where: {
          user_id: userId,
          site_id: siteId,
          refresh_token: refreshToken,
        },
        include: {
          um_site: true,
          um_user: true,
        },
      });
};