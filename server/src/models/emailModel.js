const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const EmailModel = {
  async createTemplate(data) {
    return await prisma.emailTemplate.create({
      data: {
        name: data.name,
        html: data.html,
        userId: data.userId,
        backgroundColor: data.backgroundColor,
        elements: data.elements,
        viewMode: data.viewMode,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });
  },

  async getTemplates(userId) {
    return await prisma.emailTemplate.findMany({
      where: {
        userId: userId
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  },

  async getTemplateById(id) {
    return await prisma.emailTemplate.findUnique({
      where: {
        id: id
      }
    });
  },

  async updateTemplate(id, data) {
    return await prisma.emailTemplate.update({
      where: {
        id: id
      },
      data: {
        ...data,
        updatedAt: new Date()
      }
    });
  },

  async deleteTemplate(id) {
    return await prisma.emailTemplate.delete({
      where: {
        id: id
      }
    });
  }
};

module.exports = EmailModel;