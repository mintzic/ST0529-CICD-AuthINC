require("dotenv").config();
const nodemailer = require("nodemailer");
const xlsx = require("xlsx");
const validator = require("validator");

const { inviteTemplate, verificationTemplate } = require("../templates/mailTemplates");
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

module.exports.sendInvite = function (req, res) {
  const { email } = res.locals;

  // send mail with defined transport object
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Invitation to join our platform",
    html: inviteTemplate,
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      return res.status(500).json({ error: error.message });
    }
    return res.sendStatus(200);
  });
};

module.exports.sendVerification = (req, res) => {
  const { email } = res.locals;

  // send mail with defined transport object
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Verify Email",
    html: verificationTemplate,
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      return res.status(500).json({ error: error.message });
    }
    return res.sendStatus(200);
  });
};

/**
 * Create a task in the task table and send invites to multiple emails
 * using the task queue table
 */
module.exports.createInviteTask = async (req, res) => {
  try {
    const { contact, userId, siteId } = res.locals;
    const { url } = req.params;
    const data = {
      tableName: null,
      pkName: null,
      payloadMsg: { emails: contact.validContacts, msg: url },
      priorityStatus: "HIGH",
      taskByUser: userId,
      siteId: siteId,
      userId: userId,
    };

    const task_id = await taskModel.createTaskModel(...Object.values(data));
    const status_id = await taskModel.getStatusId("PENDING");
    const array = emails.Emails.map((i, idx) => [idx, null]);

    await taskModel.createTaskQueueModel(array, task_id, status_id).then(() => {
      res.status(200).json({ validEmails: emails.Emails, invalidEmails: emails.invalidEmails });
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
      payloadMsg: {},
      priorityStatus: "HIGH",
      taskByUser: userId,
      siteId: null,
      userId: userId,
    };

    const task_id = await taskModel.createTaskModel(...Object.values(data));
    const status_id = await taskModel.getStatusId("PENDING");
    const array = reqIds.map((i, idx) => [i, null]);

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
      invalidContacts: []
    };

    data.forEach((row) => {
      const {Email, "First Name": firstName, "Last Name": lastName, siteId} = row;
      if(Email && typeof Email === "string" && validator.isEmail(Email)) {
        result.validContacts.push({Email, firstName, lastName, siteId});
      } else {
        result.invalidContacts.push({Email, firstName, lastName, siteId});
      }
    });

    res.locals.contact = result;
    next();
  } catch (error) {
    console.error("Error processing file:", error);
    res.status(500).send("Error processing file.");
  }
};
