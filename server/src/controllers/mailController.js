require("dotenv").config();
const nodemailer = require("nodemailer");
const xlsx = require("xlsx");
const validator = require("validator");
const fs = require("fs");

// using SMTP transport
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false, // True for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

module.exports.sendEmail = async function (req, res) {
  const { email } = res.locals;

  // send mail with defined transport object
  const mailOptions = {
    from: "spsocinc@gmail.com",
    to: email,
    subject: "Test Email",
    html: emailtemplate,
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      return res.status(500).json({ error: error.message });
    }
    return res.sendStatus(200);
  });
};

module.exports.getEmails = function (req, res) {
  if (!req.file) {
    return res.status(400).send("No file uploaded.");
  }

  try {
    const workbook = xlsx.read(req.file.buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(sheet);

    const emails = { email: [] };
    const invalidEmails = [];

    for (let i = 0; i < data.length; i++) {
      if (data[i].Email && typeof data[i].Email === "string") {
        if (validator.isEmail(data[i].Email)) {
          emails.email.push(data[i].Email);
        } else {
          invalidEmails.push(data[i].Email);
        }
      } else {
        invalidEmails.push(data[i].Email || "Undefined or non-string value");
      }
    }

    // Write invalid emails to a text file asynchronously
    // Create a formatted date and time string
    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const formattedTime = `${String(now.getHours()).padStart(2, "0")}-${String(now.getMinutes()).padStart(2, "0")}-${String(
      now.getSeconds()
    ).padStart(2, "0")}`;
    const fileName = `${formattedDate}_${formattedTime}_invalid_emails.txt`;

    fs.writeFile(`${fileName}_invalid_emails.txt`, invalidEmails.join("\n"), "utf-8", (err) => {
      if (err) {
        console.error("Error writing invalid emails to file:", err);
      } else {
        console.log("Invalid emails written to invalid_emails.txt");
      }
    });

    res.json({ emails });
    next();
  } catch (error) {
    console.error("Error processing file:", error);
    res.status(500).send("Error processing file.");
  }
};
