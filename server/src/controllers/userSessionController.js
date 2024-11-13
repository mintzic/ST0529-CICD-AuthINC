const userSessionModel = require('../models/userSessionModel');

module.exports.getUserSession = async (req, res) => {
    try {
        const { userId, siteId } = req.user;
    
        const sessionData = await userSessionModel.findUserSession(userId, siteId, req.cookies.refresh_token);
    
        if (!sessionData) {
          return res.status(404).json({ message: 'Session data not found' });
        }
    
        return res.status(200).json(sessionData);
      } catch (error) {
        console.error('Error retrieving session data:', error);
        return res.status(500).json({ message: 'Internal server error' });
      }
}