const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const validator = require('validator');
require('dotenv').config();
const taskModel = require('../models/tasks');

const templateController = {
  async createTemplate(req, res) {
    try {
      const { template_url, visibility, template_name } = req.body;
      const userId = res.locals.user_id || req.params.userId;
      const siteId = res.locals.site_id || req.params.siteId;
      if (!template_name) {
        return res.status(400).json({ error: 'Template name is required' });
      }
      console.log(userId, siteId, template_url, visibility, template_name);
      const template = await prisma.um_email_template.create({
        data: {
          user_id: parseInt(userId),
          site_id: parseInt(siteId),
          template_url: template_url,
          template_name: template_name,
          visibility: visibility || false,
          created_at: new Date(),
        },
      });

      res.status(201).json(template);
    } catch (error) {
      console.error('Error creating template:', error);
      res.status(500).json({ error: 'Failed to create template' });
    }
  },

  async getTemplates(req, res) {
    try {
      const userId = res.locals.user_id;
      const siteId = res.locals.site_id;
      const templates = await prisma.um_email_template.findMany({
        where: {
          user_id: parseInt(userId),
          site_id: parseInt(siteId),
        },
        orderBy: {
          created_at: 'desc',
        },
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
          visibility: true,
        },
        orderBy: {
          created_at: 'desc',
        },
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
          template_id: parseInt(templateId),
        },
        data: {
          template_url,
          visibility,
        },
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
          template_id: parseInt(templateId),
        },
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
      const user_id = res.locals.user_id;
      const site_id = res.locals.site_id;
      const { template } = req.body || res.locals;
      const { subject, email } = req.body;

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
        payload: { data: [email], siteId: site_id, template: template, content: subject },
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
};

module.exports = templateController;
