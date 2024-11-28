const cron = require('node-cron');

const { cronjob } = require('./tasks/task_cron');
const {
  analyzeFailedLogins,
  getFailedLoginsFromLastHour,
  getLoginsForLast12Hours,
  analyzeDifferentIPLogins,
} = require('./monitoring/AnalyzeLogins');
const { sendAlertEmailTask } = require('../controllers/mailController');
const { sendSMS } = require('./services/smsService');

module.exports.initializeWorkers = () => {
  // Schedule this function to run every 5 seconds
  cron.schedule('*/5 * * * * *', function () {
    cronjob(4);
  });

  cron.schedule('0 */12 * * *', async () => {
    try {
      const logs = await getLoginsForLast12Hours();
      const suspiciousActivities = analyzeDifferentIPLogins(logs);

      if (suspiciousActivities.length > 0) {
        console.log('Suspicious activities detected:', suspiciousActivities);
        await sendAlertEmailTask(suspiciousActivities);

        const phoneNumber = '(phone number you want to send to)';
        const smsMessage = 'A message from AuthINC';
        await sendSMS(phoneNumber, smsMessage);
      }
    } catch (error) {
      console.error('Error monitoring IP address changes:', error);
    }
  });

  // Schedule this function to run every hour
  cron.schedule('0 * * * *', async () => {
    try {
      const failedLogins = await getFailedLoginsFromLastHour();
      const suspiciousActivities = analyzeFailedLogins(failedLogins);

      if (suspiciousActivities.length > 0) {
        console.log('Suspicious activities detected:', suspiciousActivities);
        await sendAlertEmailTask(suspiciousActivities);
      }
    } catch (error) {
      console.error('Error monitoring failed logins:', error);
    }
  });
};
