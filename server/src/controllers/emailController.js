const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const nodemailer = require('nodemailer');
const validator = require('validator');
require('dotenv').config();
const taskModel = require('../models/tasks');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false, // True for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const emailController = {
  async createTemplate(req, res) {
    try {
      const { userId, siteId, template_url, visibility, template_name } = req.body;
      
      if (!template_name) {
        return res.status(400).json({ error: 'Template name is required' });
      }

      const template = await prisma.um_email_template.create({
        data: {
          user_id: parseInt(userId),
          site_id: parseInt(siteId),
          template_url: template_url,
          template_name: template_name,
          visibility: visibility || false,
          created_at: new Date()
        }
      });

      res.status(201).json(template);
    } catch (error) {
      console.error('Error creating template:', error);
      res.status(500).json({ error: 'Failed to create template' });
    }
  },

  async getTemplates(req, res) {
    try {
      const { userId, siteId } = req.query;
      const templates = await prisma.um_email_template.findMany({
        where: {
          user_id: parseInt(userId),
          site_id: parseInt(siteId)
        },
        orderBy: {
          created_at: 'desc'
        }
      });

      res.json(templates);
    } catch (error) {
      console.error('Error fetching templates:', error);
      res.status(500).json({ error: 'Failed to fetch templates' });
    }
  },

  async getPublicTemplates(req, res) {
    try {
      const templates = await prisma.um_email_template.findMany({
        where: {
          visibility: true
        },
        orderBy: {
          created_at: 'desc'
        }
      });

      res.json(templates);
    } catch (error) {
      console.error('Error fetching public templates:', error);
      res.status(500).json({ error: 'Failed to fetch public templates' });
    }
  },

  async updateTemplate(req, res) {
    try {
      const { templateId } = req.params;
      const { template_url, visibility } = req.body;

      const template = await prisma.um_email_template.update({
        where: {
          template_id: parseInt(templateId)
        },
        data: {
          template_url,
          visibility
        }
      });

      res.json(template);
    } catch (error) {
      console.error('Error updating template:', error);
      res.status(500).json({ error: 'Failed to update template' });
    }
  },

  async deleteTemplate(req, res) {
    try {
      const { templateId } = req.params;

      await prisma.um_email_template.delete({
        where: {
          template_id: parseInt(templateId)
        }
      });

      res.json({ message: 'Template deleted successfully' });
    } catch (error) {
      console.error('Error deleting template:', error);
      res.status(500).json({ error: 'Failed to delete template' });
    }
  },

  async createCustomEmailTask(req, res, next) {
    if (res.locals.error) {
      return next();
    }
  
    try {
      const { user_id, site_id, template } = req.body || res.locals;
      const { subject , email } = req.body;
  
      if (email) {
        if (!validator.isEmail(email)) {
          res.locals.error = [400, 'Invalid email address', 'Invalid email address'];
          return next();
        }
      }
  
      const data = {
        taskName: 'sendCustomTask',
        tableName: user_id ? 'um_user' : null,
        pkName: user_id ? 'user_id' : null,
        payload: { data: [email],siteId: site_id, template: template, content: subject },
        priority: 'High',
        taskByUser: parseInt(user_id) || null,
        siteId: parseInt(site_id) || null,
      };
  
      await taskModel.createTaskModel(...Object.values(data));
      res.status(201).json({ message: 'Custom Email Task created successfully' });
      // res.locals.success = 'Custom Email Task created successfully';
      // next();
    } catch (error) {

      res.status(500).json({ error: 'Failed to create Custom Email Task' });
      // res.locals.error = [500, 'Error creating Custom Email Task', error];
      // next();
    }
  },




  async sendCustomEmail(email,template,subject,callback) {
    try {
      const mailOptions = {
        from: `"AuthINC 🍃" <${process.env.EMAIL_DOMAIN}>`,
        to: email,
        subject: subject,
        text: 'Please view this email with an HTML email client',
        html: template
      };


      await transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending custom email:', error);
    }
  }
};

module.exports = emailController;