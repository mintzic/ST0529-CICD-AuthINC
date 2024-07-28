require("dotenv").config();
const nodemailer = require("nodemailer");
const xlsx = require("xlsx");
const validator = require("validator");
const fs = require("fs");
const path = require("path");

const inviteTemplate = path.join(__dirname, "../templates/inviteTemplate.html");
const verificationTemplate = path.join(__dirname, "../templates/verificationTemplate");
const resetTemplate = path.join(__dirname, "../templates/resetTemplate");

const taskModel = require("../models/tasks");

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

module.exports.sendInvite = async (email, payload) => {
  const htmlContent = inviteTemplate
    .replace("{{fname}}", payload.fname)
    .replace("{{lname}}", payload.lname)
    .replace("{{url}}", payload.url);

  // send mail with defined transport object
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Invitation to join our platform",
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
      throw error;
    }
    console.log("Email sent: " + info.response);
  });
};

module.exports.sendVerification = async (email, payload) => {
  // send mail with defined transport object

  const htmlContent = verificationTemplate.replace("{{code}}", payload.code);

  const mailOptions = {
    from: process.env.EMAIL_USER,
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

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      throw error;
    }
    console.log("Email sent: " + info.response);
  });
};

module.exports.sendResetPassword = async (email, payload) => {
  const htmlContent = resetTemplate.replace("{{url}}", payload.url);

  const mailOptions = {
    from: process.env.EMAIL_USER,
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

/**
 * Create a task in the task table and send invites to multiple emails
 * using the task queue table
 */
module.exports.createInviteTask = async (req, res) => {
  try {
    const { contact, userId, siteId } = res.locals;
    const { url } = req.body;
    const data = {
      tableName: null,
      pkName: null,
      payloadMsg: { task: "sendInvite", contact: contact.validContacts, msg: url },
      priorityStatus: "HIGH",
      taskByUser: userId,
      siteId: siteId,
      userId: userId,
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
    const { reqIds } = req.body;
    const { userId } = res.locals;
    const data = {
      tableName: "um_request",
      pkName: "request_id",
      payloadMsg: { task: "sendVerification" },
      priorityStatus: "HIGH",
      taskByUser: userId,
      siteId: null,
      userId: userId,
    };

    const task_id = await taskModel.createTaskModel(...Object.values(data));
    const status_id = await taskModel.getStatusId("Pending");
    const array = reqIds.map((i, idx) => [i, null]);

    await taskModel.createTaskQueueModel(array, task_id, status_id).then(() => {
      res.status(200).send();
    });
  } catch (error) {
    res.status(500).send("Error creating task");
  }
};

module.exports.createResetPasswordTask = async (req, res) => {
  try {
    const { url } = res.body;
    const { userId, siteId } = res.locals;
    const data = {
      tableName: null,
      pkName: null,
      payloadMsg: { task: "sendResetPassword", msg: url },
      priorityStatus: "HIGH",
      taskByUser: userId,
      siteId: siteId,
      userId: userId,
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
module.exports.getEmails = function (req, res) {
  if (!req.file || !req.file.buffer) {
    return res.status(400).send("No file uploaded.");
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
      const { Email, "First Name": firstName, "Last Name": lastName, siteId } = row;
      if (Email && typeof Email === "string" && validator.isEmail(Email)) {
        result.validContacts.push({ Email, firstName, lastName, siteId });
      } else {
        result.invalidContacts.push({ Email, firstName, lastName, siteId });
      }
    });

    res.locals.contact = result;
    next();
  } catch (error) {
    console.error("Error processing file:", error);
    res.status(500).send("Error processing file.");
  }
};
