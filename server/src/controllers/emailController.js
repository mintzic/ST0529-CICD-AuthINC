const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const emailController = {
  async createTemplate(req, res) {
    try {
      const { userId, siteId, template, imageUrl } = req.body;
      const deleteHash = Math.random().toString(36).substring(2, 15);
      
      const emailTemplate = await prisma.um_email_template.create({
        data: {
          user_id: userId,
          site_id: siteId,
          template_url: template,
          image_url: imageUrl,
          deleteHash,
          visibility: false
        }
      });

      res.status(201).json(emailTemplate);
    } catch (error) {
      console.error('Error creating template:', error);
      res.status(500).json({ error: 'Failed to create template' });
    }
  },

  async getTemplates(req, res) {
    try {
      const { siteId, userId } = req.query;
      
      const templates = await prisma.um_email_template.findMany({
        where: {
          site_id: parseInt(siteId),
          user_id: parseInt(userId)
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

  async updateTemplate(req, res) {
    try {
      const { templateId } = req.params;
      const { template, imageUrl, visibility } = req.body;

      const updatedTemplate = await prisma.um_email_template.update({
        where: {
          template_id: parseInt(templateId)
        },
        data: {
          template_url: template,
          image_url: imageUrl,
          visibility
        }
      });

      res.json(updatedTemplate);
    } catch (error) {
      console.error('Error updating template:', error);
      res.status(500).json({ error: 'Failed to update template' });
    }
  },

  async deleteTemplate(req, res) {
    try {
      const { templateId, deleteHash } = req.params;

      const template = await prisma.um_email_template.findUnique({
        where: {
          template_id: parseInt(templateId)
        }
      });

      if (!template || template.deleteHash !== deleteHash) {
        return res.status(403).json({ error: 'Invalid delete hash' });
      }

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