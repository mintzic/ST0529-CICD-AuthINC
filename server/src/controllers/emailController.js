const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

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
  }
};

module.exports = emailController;