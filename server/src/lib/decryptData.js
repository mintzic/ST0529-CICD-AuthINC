require('dotenv').config();
const openpgp = require('openpgp');

/**
 * Decrypts a base64 encoded string using a passphrase.
 *
 * @param {string} encryptedBase64 - The base64 encoded string to decrypt.
 * @param {string} passphrase - The passphrase used to decrypt the data.
 * @returns {Promise<Object>} - A promise that resolves to the decrypted JSON object.
 * @throws {Error} - Throws an error if decryption fails.
 */
async function decryptData(encryptedBase64, passphrase) {
  try {
    // Decode the base64 string
    const encryptedBinary = Buffer.from(encryptedBase64, 'base64');

    // Decrypt the data
    const message = await openpgp.readMessage({
      binaryMessage: encryptedBinary,
    });

    const { data: decrypted } = await openpgp.decrypt({
      message,
      passwords: [passphrase],
      format: 'utf8',
    });

    // Parse the decrypted JSON string
    const decryptedJson = JSON.parse(decrypted);
    return decryptedJson;
  } catch (error) {
    console.error('Decryption failed:', error);
    throw error;
  }
}

module.exports = decryptData;
