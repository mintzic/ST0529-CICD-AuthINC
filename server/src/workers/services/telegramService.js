const TelegramBot = require('node-telegram-bot-api');

const token = process.env.TELEGRAM_BOT_TOKEN; // Your Telegram bot token
const chatId = process.env.TELEGRAM_CHAT_ID; // The chat ID where you want to send messages

const bot = new TelegramBot(token, { polling: true });

const sendTelegramMessage = async (message) => {
  try {
    await bot.sendMessage(chatId, message);
    console.log('Telegram message sent successfully');
  } catch (error) {
    console.error('Error sending Telegram message:', error);
  }
};

module.exports = { sendTelegramMessage };



// Example of how it can be used
const { sendTelegramMessage } = require('./services/telegramService');

const handleSuspiciousActivities = async (suspiciousActivities) => {

  console.log('Suspicious activities detected:', suspiciousActivities);


  const telegramMessage = `Alert! Suspicious activities detected:\n${JSON.stringify(suspiciousActivities, null, 2)}`;

  try {
    await sendTelegramMessage(telegramMessage);
    console.log('Telegram notification sent successfully.');
  } catch (error) {
    console.error('Failed to send Telegram notification:', error);
  }
};

const exampleSuspiciousActivities = [
  {
    user_id: 123,
    site_id: 456,
    type: 'multiple-failed-logins',
    details: ['2023-10-01T12:00:00Z', '2023-10-01T12:01:00Z', '2023-10-01T12:02:00Z'],
  },
  {
    user_id: 789,
    site_id: 456,
    type: 'ip-address-change',
    details: ['192.168.1.1', '192.168.1.2'],
  },
];

handleSuspiciousActivities(exampleSuspiciousActivities);