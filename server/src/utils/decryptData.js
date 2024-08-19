require("dotenv").config();
const openpgp = require("openpgp");

module.exports.decryptData = async (encryptedBase64, passphrase) => {
  try {
    // Decode the base64 string
    const encryptedBinary = Buffer.from(encryptedBase64, "base64");

    // Decrypt the data
    const message = await openpgp.readMessage({
      binaryMessage: encryptedBinary,
    });

    const { data: decrypted } = await openpgp.decrypt({
      message,
      passwords: [passphrase],
      format: "utf8",
    });

    // Parse the decrypted JSON string
    const decryptedJson = JSON.parse(decrypted);
    return decryptedJson;
  } catch (error) {
    console.error("Decryption failed:", error);
    throw error;
  }
};
