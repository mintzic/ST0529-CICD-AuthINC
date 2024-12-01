// import { PrismaClient } from '@prisma/client';
// import { emailController } from '../../src/controllers/emailController';

// const prisma = new PrismaClient();

// describe('Email Controller Tests', () => {
//   let mockReq;
//   let mockRes;

//   beforeEach(() => {
//     mockReq = {
//       body: {},
//       query: {},
//       params: {}
//     };
//     mockRes = {
//       status: jest.fn().mockReturnThis(),
//       json: jest.fn()
//     };
//   });

//   afterEach(async () => {
//     await prisma.um_email_template.deleteMany();
//   });

//   test('createTemplate should create new template', async () => {
//     mockReq.body = {
//       userId: 1,
//       siteId: 1,
//       template: '<div>Test Template</div>',
//       imageUrl: 'http://example.com/preview.png'
//     };

//     await emailController.createTemplate(mockReq, mockRes);

//     expect(mockRes.status).toHaveBeenCalledWith(201);
//     expect(mockRes.json).toHaveBeenCalledWith(
//       expect.objectContaining({
//         user_id: 1,
//         site_id: 1,
//         template_url: '<div>Test Template</div>',
//         image_url: 'http://example.com/preview.png'
//       })
//     );
//   });

//   test('getTemplates should return templates for user and site', async () => {
//     // Create test template
//     await prisma.um_email_template.create({
//       data: {
//         user_id: 1,
//         site_id: 1,
//         template_url: 'test',
//         image_url: 'test.png',
//         deleteHash: '123'
//       }
//     });

//     mockReq.query = { userId: '1', siteId: '1' };

//     await emailController.getTemplates(mockReq, mockRes);

//     expect(mockRes.json).toHaveBeenCalledWith(
//       expect.arrayContaining([
//         expect.objectContaining({
//           user_id: 1,
//           site_id: 1
//         })
//       ])
//     );
//   });

//   test('updateTemplate should modify existing template', async () => {
//     const template = await prisma.um_email_template.create({
//       data: {
//         user_id: 1,
//         site_id: 1,
//         template_url: 'original',
//         image_url: 'original.png',
//         deleteHash: '123'
//       }
//     });

//     mockReq.params = { templateId: template.template_id.toString() };
//     mockReq.body = {
//       template: 'updated',
//       imageUrl: 'updated.png',
//       visibility: true
//     };

//     await emailController.updateTemplate(mockReq, mockRes);

//     expect(mockRes.json).toHaveBeenCalledWith(
//       expect.objectContaining({
//         template_url: 'updated',
//         image_url: 'updated.png',
//         visibility: true
//       })
//     );
//   });

//   test('deleteTemplate should remove template with valid hash', async () => {
//     const template = await prisma.um_email_template.create({
//       data: {
//         user_id: 1,
//         site_id: 1,
//         template_url: 'test',
//         image_url: 'test.png',
//         deleteHash: '123'
//       }
//     });

//     mockReq.params = {
//       templateId: template.template_id.toString(),
//       deleteHash: '123'
//     };

//     await emailController.deleteTemplate(mockReq, mockRes);

//     expect(mockRes.json).toHaveBeenCalledWith({
//       message: 'Template deleted successfully'
//     });

//     const deletedTemplate = await prisma.um_email_template.findUnique({
//       where: { template_id: template.template_id }
//     });
//     expect(deletedTemplate).toBeNull();
//   });
// });