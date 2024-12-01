const userSessionModel = require('../models/userSessionModel');
const logger = require('../logger.js');

module.exports.getUserSession = async (req, res) => {
  try {
    const { userId, siteId } = req.user;  // This already comes from your JWT middleware
    console.log('Looking for session with:', { userId, siteId });
    
    // Remove the refresh token check since we don't need it
    const sessionData = await userSessionModel.findUserSession(userId, siteId);
    
    if (!sessionData) {
      console.log('Session data not found');
      return res.status(404).json({ message: 'Session data not found' });
    }

    console.log('Session data retrieved successfully');
    return res.status(200).json(sessionData);
  } catch (error) {
    console.error('Error retrieving session data:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};