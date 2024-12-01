require('dotenv').config();
const nodemailer = require('nodemailer');
const ExcelJS = require('exceljs');
const validator = require('validator');
const fs = require('fs');
const path = require('path');
const logger = require('../logger.js');

const templates = {
  invite: fs.readFileSync(path.join(__dirname, '../templates/inviteTemplate/invite.html'), 'utf-8'),
  verification: fs.readFileSync(path.join(__dirname, '../templates/verificationTemplate/index.html'), 'utf-8'),
  reset: fs.readFileSync(path.join(__dirname, '../templates/resetTemplate/reset_password.html'), 'utf-8'),
  alert: fs.readFileSync(path.join(__dirname, '../templates/alertTemplate/a.html'), 'utf-8'),
};

const taskModel = require('../models/tasks');
const { generateResetPasswordToken } = require('../middleware/jwtMiddleware');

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
    console.error('Error connecting to the mail server:', error);
  } else {
    console.log('Mail server connected successfully 📬');
  }
});

module.exports.sendInvite = async (email, payload, callback) => {
  const htmlContent = templates.invite
    .replace('{{header}}', payload.html.header)
    .replace('{{greeting}}', payload.html.greeting)
    .replace('{{body}}', payload.html.body)
    .replace('{{token}}', payload.html.URL)
    .replace('{{footer}}', payload.html.footer)
    .replace('{{credits}}', payload.html.credits);

  // send mail with defined transport object
  const mailOptions = {
    from: `"AuthINC 🍃" <${process.env.EMAIL_DOMAIN}>`,
    to: email,
    subject: payload.subject,
    text: payload.text,
    html: payload.template || htmlContent,
    attachments: !payload.template
      ? [
          {
            filename: 'image-1.png',
            path: path.join(__dirname, '../templates/inviteTemplate/images/image-1.png'),
            cid: 'image-1',
          },
          {
            filename: 'image-2.png',
            path: path.join(__dirname, '../templates/inviteTemplate/images/image-2.png'),
            cid: 'image-2',
          },
        ]
      : null,
  };

  transporter.sendMail(mailOptions, callback);
};

module.exports.sendVerification = async (email, payload, callback) => {
  const htmlContent = templates.verification
    .replace('{{header}}', payload.html.header)
    .replace('{{greeting}}', payload.html.greeting)
    .replace('{{body}}', payload.html.body)
    .replace('{{token}}', payload.html.URL)
    .replace('{{footer}}', payload.html.footer)
    .replace('{{credits}}', payload.html.credits);

  const mailOptions = {
    from: `"AuthINC 🍃" <${process.env.EMAIL_DOMAIN}>`,
    to: email,
    subject: payload.subject,
    text: payload.text,
    html: payload.template || htmlContent,
    attachments: !payload.template
      ? [
          {
            filename: 'image-1.png',
            path: path.join(__dirname, '../templates/verificationTemplate/images/image-1.png'),
            cid: 'image-1',
          },
          {
            filename: 'image-2.png',
            path: path.join(__dirname, '../templates/verificationTemplate/images/image-2.png'),
            cid: 'image-2',
          },
        ]
      : null,
  };

  transporter.sendMail(mailOptions, callback);
};

module.exports.sendRecoveryEmail = async (email, payload, callback) => {
  const htmlContent = templates.verification
    .replace('{{header}}', payload.html.header)
    .replace('{{greeting}}', payload.html.greeting)
    .replace('{{body}}', payload.html.body)
    .replace('{{token}}', payload.html.URL)
    .replace('{{footer}}', payload.html.footer)
    .replace('{{credits}}', payload.html.credits);

  const mailOptions = {
    from: `"AuthINC 🍃" <${process.env.EMAIL_DOMAIN}>`,
    to: email,
    subject: payload.subject,
    text: payload.text,
    html: payload.template || htmlContent,
    attachments: !payload.template
      ? [
          {
            filename: 'image-1.png',
            path: path.join(__dirname, '../templates/verificationTemplate/images/image-1.png'),
            cid: 'image-1',
          },
          {
            filename: 'image-2.png',
            path: path.join(__dirname, '../templates/verificationTemplate/images/image-2.png'),
            cid: 'image-2',
          },
        ]
      : null,
  };

  transporter.sendMail(mailOptions, callback);
};

module.exports.sendResetPassword = async (email, payload, callback) => {
  const htmlContent = templates.reset
    .replace('{{header}}', payload.html.header)
    .replace('{{greeting}}', payload.html.greeting)
    .replace('{{body}}', payload.html.body)
    .replace('{{token}}', payload.html.URL)
    .replace('{{footer}}', payload.html.footer)
    .replace('{{credits}}', payload.html.credits);

  const mailOptions = {
    from: `"AuthINC 🍃" <${process.env.EMAIL_DOMAIN}>`,
    to: email,
    subject: payload.subject,
    text: payload.text,
    html: payload.template || htmlContent,
    attachments: !payload.template
      ? [
          {
            filename: 'image-1.png',
            path: path.join(__dirname, '../templates/resetTemplate/images/image-1.png'),
            cid: 'image-1',
          },
          {
            filename: 'image-2.png',
            path: path.join(__dirname, '../templates/resetTemplate/images/image-2.png'),
            cid: 'image-2',
          },
        ]
      : null,
  };

  transporter.sendMail(mailOptions, callback);
};

module.exports.sendAlert = async (email, payload, callback) => {
  const htmlContent = templates.alert
    .replace('{{header}}', payload.html.header)
    .replace('{{greeting}}', payload.html.greeting)
    .replace('{{body}}', payload.html.body)
    .replace('{{token}}', payload.html.URL)
    .replace('{{footer}}', payload.html.footer)
    .replace('{{credits}}', payload.html.credits);

  const mailOptions = {
    from: `"AuthINC 🍃" <${process.env.EMAIL_DOMAIN}>`,
    to: email,
    subject: payload.subject,
    text: payload.text,
    html: payload.template || htmlContent,
    attachments: !payload.template
      ? [
          {
            filename: 'a.jpg',
            path: path.join(__dirname, '../templates/alertTemplate/images/a.jpg'),
            cid: 'image-1',
          },
        ]
      : null,
  };

  transporter.sendMail(mailOptions, callback);
};

// module.exports.sendCustomEmail = async (email, template, subject, callback) => {
//   try {
//     console.log(email, template, subject);

//     const mailOptions = {
//       from: `"AuthINC 🍃" <${process.env.EMAIL_DOMAIN}>`,
//       to: email,
//       subject: subject,
//       text: 'Please view this email with an HTML email client',
//       html: template,
//     };

//     transporter.sendMail(mailOptions, callback);
//   } catch (error) {
//     console.error('Error sending custom email:', error);
//   }
// };

module.exports.sendCustomEmail = async (email, template, subject, callback) => {
  try {
    console.log('Processing email to:', email);

    // Convert base64 images to attachments
    let modifiedTemplate = template;
    const attachments = [];
    let imageCounter = 0;

    // Process all images in the template
    modifiedTemplate = modifiedTemplate.replace(
      /<img[^>]*src="data:image\/[^"]+;base64,[^"]*"[^>]*>/g,
      (match) => {
        try {
          // Extract base64 data
          const base64Match = match.match(/src="data:image\/([^;]+);base64,([^"]+)"/);
          if (!base64Match) return match;

          const [_, imageType, base64Data] = base64Match;
          const cid = `image_${imageCounter}`;

          // Add to attachments
          attachments.push({
            filename: `image_${imageCounter}.${imageType}`,
            content: Buffer.from(base64Data, 'base64'),
            cid: cid,
            contentType: `image/${imageType}`,
            contentDisposition: 'inline'
          });

          imageCounter++;
          return match.replace(/src="data:image\/[^"]+;base64,[^"]*"/, `src="cid:${cid}"`);
        } catch (err) {
          console.error('Error processing image:', err);
          return match;
        }
      }
    );

    // Prepare email template with proper styling
    const finalTemplate = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            .email-container {
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            img {
              max-width: 100%;
              height: auto;
              display: block;
              margin: 10px 0;
            }
          </style>
        </head>
        <body>
          <div class="email-container">
            ${modifiedTemplate}
          </div>
        </body>
      </html>
    `;

    const mailOptions = {
      from: `"AuthINC 🍃" <${process.env.EMAIL_DOMAIN}>`,
      to: email,
      subject: subject,
      text: 'Please view this email with an HTML email client',
      html: finalTemplate,
      attachments: attachments.length > 0 ? attachments : null
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error('Error sending email:', error);
        callback(error);
      } else {
        console.log('Email sent successfully:', info.response);
        callback(null, info);
      }
    });
  } catch (error) {
    console.error('Error in sendCustomEmail:', error);
    callback(error);
  }
};


module.exports.sendEmail = async (email, payload, callback) => {
  const mailOptions = {
    from: `"${payload.from}" <${process.env.EMAIL_DOMAIN}>`,
    to: email,
    subject: payload.subject,
    text: payload.text,
    html: payload.html,
  };

  transporter.sendMail(mailOptions, callback);
};

module.exports.createEmailTask = async (req, res, next) => {
  try {
    const { email, subject, text, html, recipient } = req.body;
    const { user_id, site_id } = req.body || res.locals;

    if (email) {
      if (!validator.isEmail(email)) {
        res.locals.error = [400, 'Invalid email address', 'Invalid email address'];
        return next();

      }
    }

    const data = {
      taskName: 'sendEmail',
      tableName: user_id ? 'um_user' : null,
      pkName: user_id ? 'user_id' : null,
      payload: {
        data: email ? [email] : [parseInt(recipient)],
        content: html || text,
        others: { subject: subject, text: text },
        siteId: site_id,
      },
      priority: 'Low',
      taskByUser: parseInt(user_id) || null,
      siteId: parseInt(site_id),
    };

    // console.log("Received: ", data);

    await taskModel.createTaskModel(...Object.values(data));
    res.locals.success = 'Email Task created successfully';
    next();
  } catch (error) {
    res.locals.error = [500, 'Error creating Email Task', error];
    next();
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
        res.locals.error = [400, 'Invalid email address', 'Invalid email address'];
        return next();
      }
    }

    const data = {
      taskName: 'sendInvite',
      tableName: user_id ? 'um_user' : null,
      pkName: user_id ? 'user_id' : null,
      payload: { data: contact.validContacts, content: url, siteId: site_id },
      priority: 'High',
      taskByUser: parseInt(user_id) || null,
      siteId: parseInt(site_id),
    };

    // console.log("Received: ", data);

    await taskModel.createTaskModel(...Object.values(data));
    res.locals.success = 'Invite Task created successfully';
    next();
  } catch (error) {
    res.locals.error = [500, 'Error creating Invite Task', error];
    next();
  }
};

/**
 * Create a task in the task table and send verification emails to multiple emails
 */
module.exports.createVerificationTask = async (req, res, next) => {
  try {
    const { user_id, site_id, token, email } = req.body;

    if (email) {
      if (!validator.isEmail(email)) {
        res.locals.error = [400, 'Invalid email address', 'Invalid email address'];
        return next();
      }
    }

    const data = {
      taskName: 'sendVerification',
      tableName: user_id ? 'um_user' : null,
      pkName: user_id ? 'user_id' : null,
      payload: {
        data: email ? [email] : [parseInt(user_id)],
        content: token,
        siteId: site_id,
      },
      priority: 'High',
      taskByUser: parseInt(user_id) || null,
      siteId: parseInt(site_id),
    };

    // console.log("Received: ", data);

    await taskModel.createTaskModel(...Object.values(data));
    res.locals.success = 'Verification Task created successfully';
    next();
  } catch (error) {
    console.error('Error creating Verification Task');
    res.locals.error = [500, 'Error creating Verification Task', error];
    next();
  }
};

// This function is for debugging purposes
module.exports.createResetPasswordTask = async (req, res, next) => {
  try {
    const { token, email, user_id, site_id } = req.body;

    if (email) {
      if (!validator.isEmail(email)) {
        res.locals.error = [400, 'Invalid email address', 'Invalid email address'];
        return next();
      }
    }

    const data = {
      taskName: 'sendResetPassword',
      tableName: user_id ? 'um_user' : null,
      pkName: user_id ? 'user_id' : null,
      payload: {
        data: email ? [email] : [parseInt(user_id)],
        content: token,
        siteId: site_id,
      },
      priority: 'High',
      taskByUser: parseInt(user_id) || null,
      siteId: parseInt(site_id),
    };

    // console.log("Received: ", data);

    await taskModel.createTaskModel(...Object.values(data));
    res.locals.success = 'Reset Password Task created successfully';
    next();
  } catch (error) {
    res.locals.error = [500, 'Error creating Reset Password Task', error];
    next();
  }
};

module.exports.sendAlertEmailTask = async (suspiciousActivities) => {
  try {
    const userId = suspiciousActivities[0].user_id;
    const siteId = suspiciousActivities[0].site_id;
    const token = generateResetPasswordToken(userId, siteId);

    const data = {
      taskName: 'sendAlert',
      tableName: 'um_user',
      pkName: 'user_id',
      payload: {
        data: [userId],
        content: `https://authinc.site/resetPassword?token=${token}`,
        siteId: siteId,
      },
      priority: 'Critical',
      taskByUser: parseInt(userId),
      siteId: parseInt(siteId),
    };

    await taskModel.createTaskModel(...Object.values(data));
  } catch (error) {
    console.error('Error sending alert email:', error);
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

  if (!req.file || req.file.mimetype !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
    logger.warning('Request logged', {
      request_method: req.method,
      api_requested: req.originalUrl,
      body: req.body,
      headers: req.headers,
      user_ip: req.headers['x-forwarded-for'] || req.ip,
      user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
      error_message: 'Invalid File Format, Excel only!',
      site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
      user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
    });

    return res.status(400).send('Invalid file format. Please upload an Excel file.');
  }

  try {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(req.file.buffer);
    const worksheet = workbook.getWorksheet(1);

    let columnMappings = {};

    // Assume the first row contains headers
    worksheet.getRow(1).eachCell((cell, colNumber) => {
      const header = cell.value.toLowerCase().trim();
      columnMappings[header] = colNumber;
    });
    console.log(columnMappings);
    if (!columnMappings['email']) {
      logger.warning('Request logged', {
        request_method: req.method,
        api_requested: req.originalUrl,
        body: req.body,
        headers: req.headers,
        user_ip: req.headers['x-forwarded-for'] || req.ip,
        user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
        error_message: 'No emails found in column!',
        site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
        user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
      });

      return res.status(400).send('No email column found in the file.');
    }

    // Iterate over the rows starting from the second row
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1 || row.hidden || row.getCell(columnMappings['email']).hidden) return;

      let recipient;
      if (row.getCell(columnMappings['email']).value.text) {
        recipient = row.getCell(columnMappings['email']).value.text;
      } else {
        recipient = row.getCell(columnMappings['email']).value;
      }
      const contactData = {};

      Object.keys(columnMappings).forEach((header) => {
        contactData[header] = row.getCell(columnMappings[header]).value;
      });

      if (recipient && typeof recipient === 'string' && validator.isEmail(recipient)) {
        const { email, ...others } = contactData;
        result.validContacts.push({ email: recipient, ...others });
      } else {
        const { email, ...others } = contactData;
        result.invalidContacts.push({ email: recipient, ...others });
      }
      console.log(contactData);
    });

    if (result.validContacts.length === 0) {
      logger.warning('Request logged', {
        request_method: req.method,
        api_requested: req.originalUrl,
        body: req.body,
        headers: req.headers,
        user_ip: req.headers['x-forwarded-for'] || req.ip,
        user_os: req.headers['user-agent'] || 'UNKNOWN_USER_OS',
        error_message: 'No Valid Email Address Found!',
        site_id: req.body.site_id !== undefined ? parseInt(req.body.site_id, 10) : null,
        user_id: req.body.user_id !== undefined ? parseInt(req.body.user_id, 10) : null,
      });
      return res.status(400).send('No valid email addresses found in the file.');
    }
    res.locals.contact = result;
    next();
  } catch (error) {
    res.locals.error = [500, 'Error processing file', error];
    next();
  }
};
