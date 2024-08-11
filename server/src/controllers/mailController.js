require("dotenv").config();
const nodemailer = require("nodemailer");
const ExcelJS = require("exceljs");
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

module.exports.sendInvite = async (email, payload, callback) => {
  const htmlContent = inviteTemplate
    .replace("{{site}}", payload.site)
    .replace("{{site-desc}}", payload.site)
    .replace("{{url}}", payload.content);

  // send mail with defined transport object
  const mailOptions = {
    from: `"AuthINC 🍃" <no-reply@${process.env.EMAIL_DOMAIN}>`,
    to: email,
    subject: "AuthINC Invitation 🌱",
    text: "You have been invited to join our platform",
    html: payload.template || htmlContent,
    attachments: !payload.template
      ? [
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
        ]
      : null,
  };

  transporter.sendMail(mailOptions, callback);
};

module.exports.sendVerification = async (email, payload, callback) => {
  const htmlContent = verificationTemplate
    .replace("{{code}}", payload.content)
    .replace("{{site}}", payload.site)
    .replace("{{site-foo}}", payload.site);

  const mailOptions = {
    from: `"AuthINC 🍃" <no-reply@${process.env.EMAIL_DOMAIN}>`,
    to: email,
    subject: "Verify Email",
    html: payload.template || htmlContent,
    attachments: !payload.template
      ? [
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
        ]
      : null,
  };

  transporter.sendMail(mailOptions, callback);
};

module.exports.sendResetPassword = async (email, payload, callback) => {
  const htmlContent = resetTemplate
    .replace("{{site}}", payload.site)
    .replace("{{site-desc}}", payload.site)
    .replace("{{url}}", payload.content);

  const mailOptions = {
    from: `"AuthINC 🍃" <no-reply@${process.env.EMAIL_DOMAIN}>`,
    to: email,
    subject: "Reset Password",
    html: payload.template || htmlContent,
    attachments: !payload.template
      ? [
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
        ]
      : null,
  };

  transporter.sendMail(mailOptions, callback);
};

module.exports.createEmailTask = async (req, res, next) => {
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
  if (res.locals.error) {
    return next();
  }

  try {
    const { contact } = res.locals;
    const { user_id, site_id } = req.body || res.locals;
    const { url, email } = req.body;

    if (email) {
      if (!validator.isEmail(email)) {
        return res.status(400).send("Invalid email address");
      }
    }

    const data = {
      taskName: "sendInvite",
      tableName: user_id ? "um_user" : null,
      pkName: user_id ? "user_id" : null,
      payloadMsg: { data: contact.validContacts, content: url, siteId: site_id },
      priorityStatus: "High",
      taskByUser: parseInt(user_id) || null,
      siteId: parseInt(site_id),
    };

    // console.log("Received: ", data);

    await taskModel.createTaskModel(...Object.values(data));
    res.locals.success = "Invite Task created successfully";
    next();
  } catch (error) {
    res.locals.error = [500, "Error creating Invite Task", error];
    next();
  }
};

/**
 * Create a task in the task table and send verification emails to multiple emails
 */
module.exports.createVerificationTask = async (req, res) => {
  if (res.locals.error) {
    return next();
  }

  try {
    const { user_id, site_id, token, email } = req.body;

    if (email) {
      if (!validator.isEmail(email)) {
        return res.status(400).send("Invalid email address");
      }
    }

    const data = {
      taskName: "sendVerification",
      tableName: user_id ? "um_user" : null,
      pkName: user_id ? "user_id" : null,
      payload: { data: email ? [email] : [parseInt(user_id)], content: token, siteId: site_id },
      priority: "High",
      taskByUser: parseInt(user_id) || null,
      siteId: parseInt(site_id),
    };

    // console.log("Received: ", data);

    await taskModel.createTaskModel(...Object.values(data));
    res.locals.success = "Verification Task created successfully";
    next();
  } catch (error) {
    res.locals.error = [500, "Error creating Verification Task", error];
    next();
  }
};

// This function is for debugging purposes
module.exports.createResetPasswordTask = async (req, res) => {
  if (res.locals.error) {
    return next();
  }

  try {
    const { token, email, user_id, site_id } = req.body;

    const data = {
      taskName: "sendResetPassword",
      tableName: user_id ? "um_user" : null,
      pkName: user_id ? "user_id" : null,
      payload: { data: email ? [email] : [parseInt(user_id)], content: token, siteId: site_id },
      priority: "High",
      taskByUser: parseInt(user_id) || null,
      siteId: parseInt(site_id),
    };

    // console.log("Received: ", data);

    await taskModel.createTaskModel(...Object.values(data));
    res.locals.success = "Reset Password Task created successfully";
    next();
  } catch (error) {
    res.locals.error = [500, "Error creating Reset Password Task", error];
    next();
  }
};

/**
 * Get emails from uploaded file
 */
module.exports.getEmails = async function (req, res, next) {
  const result = {
    validContacts: [],
    invalidContacts: [],
  };

  if ((!req.file || !req.file.buffer) && req.body.email) {
    result.validContacts.push(req.body.email);
    res.locals.contact = result;
    return next();
  }

  if ((!req.file || !req.file.buffer) && req.body.userId) {
    result.validContacts.push(parseInt(req.body.userId));
    res.locals.contact = result;
    return next();
  }

  if (!req.file || req.file.mimetype !== "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
    return res.status(400).send("Invalid file format. Please upload an Excel file.");
  }

  try {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(req.file.buffer);
    const worksheet = workbook.getWorksheet(1);

    let emailColumnIndex = null;
    let messageColumnIndex = null;

    // Assume the first row contains headers
    worksheet.getRow(1).eachCell((cell, colNumber) => {
      const header = cell.value.toLowerCase().trim();
      if (header === "email") {
        emailColumnIndex = colNumber;
      } else if (header === "message") {
        messageColumnIndex = colNumber;
      }
    });

    if (emailColumnIndex === null) {
      return res.status(400).send("No email column found in the file.");
    }

    // Iterate over the rows starting from the second row
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return; // Skip header row

      const email = row.getCell(emailColumnIndex).value;
      const message = messageColumnIndex ? row.getCell(messageColumnIndex).value : null;

      if (email && typeof email === "string" && validator.isEmail(email)) {
        result.validContacts.push({ email: email, message: message });
      } else {
        result.invalidContacts.push({ email: email, message: message });
      }
    });

    if (result.validContacts.length === 0) {
      return res.status(400).send("No valid email addresses found in the file.");
    }

    res.locals.contact = result;
    next();
  } catch (error) {
    // console.error("Error processing file:", error);
    res.locals.error = [500, "Error processing file", error];
    next();
  }
};
