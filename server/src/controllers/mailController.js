require("dotenv").config();
const nodemailer = require("nodemailer");
const xlsx = require("xlsx");
const validator = require("validator");
const fs = require("fs");
const path = require("path");

const inviteTemplatePath = path.join(__dirname, "../templates/inviteTemplate/invite.html");
const verificationTemplatePath = path.join(__dirname, "../templates/verificationTemplate/index.html");
const resetTemplatePath = path.join(__dirname, "../templates/resetTemplate/reset_password.html");

const inviteTemplate = fs.readFileSync(inviteTemplatePath, "utf-8");
const verificationTemplate = fs.readFileSync(verificationTemplatePath, "utf-8");
const resetTemplate = fs.readFileSync(resetTemplatePath, "utf-8");

const taskModel = require("../models/tasks");

// using MailerSend SMTP transport
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false, // True for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

transporter.verify((error, success) => {
  if (error) {
    console.error("Error connecting to the mail server:", error);
  } else {
    console.log("Mail server connected successfully 📬");
  }
});

module.exports.sendInvite = async (email, payload) => {
  const htmlContent = inviteTemplate
    .replace("{{site}}", payload.site)
    .replace("{{site-desc}}", payload.site)
    .replace("{{fname}}", payload.fname)
    .replace("{{url}}", payload.url);

  // send mail with defined transport object
  const mailOptions = {
    from: `"AuthINC 🍃" <no-reply@${process.env.EMAIL_DOMAIN}>`,
    to: email,
    subject: "AuthINC Invitation 🌱",
    text: "You have been invited to join our platform",
    html: htmlContent,
    attachments: [
      {
        filename: "image-1.png",
        path: path.join(__dirname, "../templates/inviteTemplate/images/image-1.png"),
        cid: "image-1",
      },
      {
        filename: "image-2.png",
        path: path.join(__dirname, "../templates/inviteTemplate/images/image-2.png"),
        cid: "image-2",
      },
    ],
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.log("Error sending email:", error);
    }
    console.log("Email sent: " + info);
  });
};

module.exports.sendVerification = async (email, payload, callback) => {
  const htmlContent = verificationTemplate
    .replace("{{fname}}", payload.fname)
    .replace("{{code}}", payload.code)
    .replace("{{site}}", payload.site)
    .replace("{{site-foo}}", payload.site);

  const mailOptions = {
    from: `"AuthINC 🍃" <no-reply@${process.env.EMAIL_DOMAIN}>`,
    to: email,
    subject: "Verify Email",
    html: htmlContent,
    attachments: [
      {
        filename: "image-1.png",
        path: path.join(__dirname, "../templates/verificationTemplate/images/image-1.png"),
        cid: "image-1",
      },
      {
        filename: "image-2.png",
        path: path.join(__dirname, "../templates/verificationTemplate/images/image-2.png"),
        cid: "image-2",
      },
    ],
  };

  transporter.sendMail(mailOptions, callback);
};

module.exports.sendResetPassword = async (email, payload) => {
  const htmlContent = resetTemplate
    .replace("{{site}}", payload.site)
    .replace("{{site-desc}}", payload.site)
    .replace("{{url}}", payload.url);

  const mailOptions = {
    from: `"AuthINC 🍃" <no-reply@${process.env.EMAIL_DOMAIN}>`,
    to: email,
    subject: "Reset Password",
    html: htmlContent,
    attachments: [
      {
        filename: "image-1.png",
        path: path.join(__dirname, "../templates/resetTemplate/images/image-1.png"),
        cid: "image-1",
      },
      {
        filename: "image-2.png",
        path: path.join(__dirname, "../templates/resetTemplate/images/image-2.png"),
        cid: "image-2",
      },
    ],
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      throw error;
    }
    console.log("Email sent: " + info.response);
  });
};

module.exports.createEmailTask = async (req, res) => {
  try {
  } catch (error) {
    res.status(500).send("Error creating task");
  }
};

/**
 * Create a task in the task table and send invites to multiple emails
 * using the task queue table
 */
module.exports.createInviteTask = async (req, res, next) => {
  try {
    const { contact } = res.locals;
    const { url, userId, siteId } = req.body;
    const data = {
      tableName: null,
      pkName: null,
      payloadMsg: { task: "sendInvite", contact: contact.validContacts, msg: url },
      priorityStatus: "High",
      taskByUser: parseInt(userId),
      siteId: parseInt(siteId),
      userId: parseInt(userId),
    };

    const task_id = await taskModel.createTaskModel(...Object.values(data));
    const status_id = await taskModel.getStatusId("Pending");
    const array = contact.validContacts.map((i, idx) => [idx, null]);

    await taskModel.createTaskQueueModel(array, task_id, status_id).then(() => {
      res.status(200).json({ validEmails: contact.validContacts, invalidEmails: contact.invalidContacts });
    });
  } catch (error) {
    res.status(500).send("Error creating task");
  }
};

/**
 * Create a task in the task table and send verification emails to multiple emails
 */
module.exports.createVerificationTask = async (req, res) => {
  try {
    const { siteId, email, code } = req.body;

    // Test if the email is valid
    if (!validator.isEmail(email)) {
      return res.status(400).send("Invalid email address");
    }

    const data = {
      tableName: null,
      pkName: null,
      payloadMsg: { task: "sendVerification", siteId: siteId, firstName: firstName, email: email, code: code },
      priorityStatus: "High",
      taskByUser: null,
      siteId: parseInt(siteId),
      userId: null,
    };

    const task_id = await taskModel.createTaskModel(...Object.values(data));
    const status_id = await taskModel.getStatusId("Pending");
    const array = [[null, null]];

    await taskModel.createTaskQueueModel(array, task_id, status_id).then(() => {
      res.status(200).send();
    });
  } catch (error) {
    res.status(500).send("Error creating task");
  }
};

module.exports.createResetPasswordTask = async (req, res) => {
  try {
    const { url } = req.body;
    const { userId, siteId } = res.locals;
    const data = {
      tableName: null,
      pkName: null,
      payloadMsg: { task: "sendResetPassword", msg: url },
      priorityStatus: "High",
      taskByUser: parseInt(userId),
      siteId: parseInt(siteId),
      userId: parseInt(userId),
    };

    const task_id = await taskModel.createTaskModel(...Object.values(data));
    const status_id = await taskModel.getStatusId("Pending");
    const array = [[null, userId]];

    await taskModel.createTaskQueueModel(array, task_id, status_id).then(() => {
      res.status(200).send();
    });
  } catch (error) {
    res.status(500).send("Error creating task");
  }
};

/**
 * Get emails from uploaded file
 */
module.exports.getEmails = function (req, res, next) {
  if (!req.file || !req.file.buffer) {
    return res.status(400).send("No file uploaded.");
  } else if (req.file.mimetype !== "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
    // Refers to https://developer.mozilla.org/en-US/docs/Web/HTTP/Basics_of_HTTP/MIME_types/Common_types
    return res.status(400).send("Invalid file format. Please upload an Excel file.");
  }

  try {
    const workbook = xlsx.read(req.file.buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(sheet);

    const result = {
      validContacts: [],
      invalidContacts: [],
    };

    data.forEach((row) => {
      const { email, firstName, lastName, site_id: siteId } = row;
      if (email && typeof email === "string" && validator.isEmail(email)) {
        result.validContacts.push({ email, firstName, lastName, siteId });
      } else {
        result.invalidContacts.push({ email, firstName, lastName, siteId });
      }
    });

    if (result.validContacts.length === 0) {
      return res.status(400).send("No valid email addresses found in the file.");
    }

    res.locals.contact = result;
    next();
  } catch (error) {
    console.error("Error processing file:", error);
    res.status(500).send("Error processing file.");
  }
};
