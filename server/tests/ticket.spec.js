const { test, expect } = require('@playwright/test');

// Tests need to be inside a test file with .spec.js extension
test('should successfully create email task', async ({ request }) => {
  const emailData = {
    email: 'minthitkhine2005@gmail.com',
    subject: 'welcome',
    text: 'cifu',
    html: '<p>cifu</p>'
  };
  
  console.log('Sending data:', emailData);

  const response = await request.post('http://localhost:3000/api/d/m/c', {
    headers: {
      'Content-Type': 'application/json',
    },
    data: emailData
  });

  console.log('Response status:', response.status());
  
  expect(response.status()).toBe(200);
});
// const { test, expect, beforeAll, afterAll, beforeEach, afterEach } = require('@playwright/test');
// const ticketModel = require('../src/models/ticketModel');

// let browser;
// let page;

// test.beforeAll(async () => {
//   browser = await require('@playwright/test').chromium.launch();
//   page = await browser.newPage();
// });

// test.afterAll(async () => {
//   await browser.close();
// });

// test('should return a list of tickets', async () => {
//     jest.spyOn(ticketModel, 'getAllTickets').mockResolvedValue([
//         {
//           ticket_id: 1,
//           ticket_uuid: 'abc123',
//           chat_id: 1,
//           email: 'test@example.com',
//           title: 'Test Ticket 1',
//           description: 'This is a test ticket',
//           priority: 'high',
//           status_name: 'open',
//           chat: { chat_id: 1, user_id: 1, created_at: new Date() },
//           assignee: { user_id: 1, name: 'John Doe' },
//           um_status: { status_id: 1, status_name: 'open' }
//         },
//         {
//           ticket_id: 2,
//           ticket_uuid: 'def456',
//           chat_id: 2,
//           email: 'test2@example.com',
//           title: 'Test Ticket 2',
//           description: 'This is another test ticket',
//           priority: 'low',
//           status_name: 'closed',
//           chat: { chat_id: 2, user_id: 2, created_at: new Date() },
//           assignee: { user_id: 2, name: 'Jane Smith' },
//           um_status: { status_id: 2, status_name: 'closed' }
//         }
//       ]);  
//   });

// test.describe('Ticket API Routes', () => {
//   let browser, page;

//   beforeAll(async () => {
//     browser = await chromium.launch();
//     page = await browser.newPage();
//   });

//   afterAll(async () => {
//     await browser.close();
//   });

//   beforeEach(() => {
//     // Set up mock data for the ticket model
//     jest.spyOn(ticketModel, 'getAllTickets').mockResolvedValue([
//       {
//         ticket_id: 1,
//         ticket_uuid: 'abc123',
//         chat_id: 1,
//         email: 'test@example.com',
//         title: 'Test Ticket 1',
//         description: 'This is a test ticket',
//         priority: 'high',
//         status_name: 'open',
//         chat: { chat_id: 1, user_id: 1, created_at: new Date() },
//         assignee: { user_id: 1, name: 'John Doe' },
//         um_status: { status_id: 1, status_name: 'open' }
//       },
//       {
//         ticket_id: 2,
//         ticket_uuid: 'def456',
//         chat_id: 2,
//         email: 'test2@example.com',
//         title: 'Test Ticket 2',
//         description: 'This is another test ticket',
//         priority: 'low',
//         status_name: 'closed',
//         chat: { chat_id: 2, user_id: 2, created_at: new Date() },
//         assignee: { user_id: 2, name: 'Jane Smith' },
//         um_status: { status_id: 2, status_name: 'closed' }
//       }
//     ]);

//     jest.spyOn(ticketModel, 'getUniqueTicket').mockResolvedValue({
//       ticket_id: 1,
//       ticket_uuid: 'abc123',
//       chat_id: 1,
//       email: 'test@example.com',
//       title: 'Test Ticket 1',
//       description: 'This is a test ticket',
//       priority: 'high',
//       status_name: 'open',
//       chat: { chat_id: 1, user_id: 1, created_at: new Date() },
//       assignee: { user_id: 1, name: 'John Doe' },
//       um_status: { status_id: 1, status_name: 'open' }
//     });

//     jest.spyOn(ticketModel, 'createTicket').mockResolvedValue({
//       ticket_id: 3,
//       ticket_uuid: 'ghi789',
//       chat_id: 3,
//       email: 'new@example.com',
//       title: 'New Test Ticket',
//       description: 'This is a new test ticket',
//       priority: 'medium',
//       status_name: 'open',
//       chat: { chat_id: 3, user_id: 3, created_at: new Date() },
//       assignee: { user_id: 3, name: 'Bob Smith' },
//       um_status: { status_id: 1, status_name: 'open' }
//     });

//     jest.spyOn(ticketModel, 'updateTicket').mockResolvedValue({
//       ticket_id: 1,
//       ticket_uuid: 'abc123',
//       chat_id: 1,
//       email: 'test@example.com',
//       title: 'Updated Test Ticket',
//       description: 'This is an updated test ticket',
//       priority: 'high',
//       status_name: 'open',
//       chat: { chat_id: 1, user_id: 1, created_at: new Date() },
//       assignee: { user_id: 1, name: 'John Doe' },
//       um_status: { status_id: 1, status_name: 'open' }
//     });

//     jest.spyOn(ticketModel, 'deleteTicket').mockResolvedValue();
//   });

//   afterEach(() => {
//     // Clean up mocks
//     jest.restoreAllMocks();
//   });

//   test('should return a list of tickets', async ({ page }) => {
//     await page.goto('/tickets');
//     const response = await page.content();
//     expect(JSON.parse(response)).toEqual([
//       {
//         ticket_id: 1,
//         ticket_uuid: 'abc123',
//         chat_id: 1,
//         email: 'test@example.com',
//         title: 'Test Ticket 1',
//         description: 'This is a test ticket',
//         priority: 'high',
//         status_name: 'open',
//         chat: { chat_id: 1, user_id: 1, created_at: expect.any(Date) },
//         assignee: { user_id: 1, name: 'John Doe' },
//         um_status: { status_id: 1, status_name: 'open' }
//       },
//       {
//         ticket_id: 2,
//         ticket_uuid: 'def456',
//         chat_id: 2,
//         email: 'test2@example.com',
//         title: 'Test Ticket 2',
//         description: 'This is another test ticket',
//         priority: 'low',
//         status_name: 'closed',
//         chat: { chat_id: 2, user_id: 2, created_at: expect.any(Date) },
//         assignee: { user_id: 2, name: 'Jane Smith' },
//         um_status: { status_id: 2, status_name: 'closed' }
//       }
//     ]);
//   });

//   test('should return a single ticket', async ({ page }) => {
//     await page.goto('/tickets/1');
//     const response = await page.content();
//     expect(JSON.parse(response)).toEqual({
//       ticket_id: 1,
//       ticket_uuid: 'abc123',
//       chat_id: 1,
//       email: 'test@example.com',
//       title: 'Test Ticket 1',
//       description: 'This is a test ticket',
//       priority: 'high',
//       status_name: 'open',
//       chat: { chat_id: 1, user_id: 1, created_at: expect.any(Date) },
//       assignee: { user_id: 1, name: 'John Doe' },
//       um_status: { status_id: 1, status_name: 'open' }
//     });
//   });

//   test('should return 404 if ticket is not found', async ({ page }) => {
//     jest.spyOn(ticketModel, 'getUniqueTicket').mockResolvedValue(null);
//     await page.goto('/tickets/100');
//     const response = await page.content();
//     expect(JSON.parse(response)).toEqual({ error: 'Ticket not found' });
//     expect(page.url()).toContain('/tickets/100');
//   });

//   test('should create a new ticket', async ({ page }) => {
//     await page.goto('/tickets', { method: 'POST', data: { ticket_uuid: 'ghi789', chat_id: 3, email: 'new@example.com', title: 'New Test Ticket', description: 'This is a new test ticket', priority: 'medium', status_name: 'open' } });
//     const response = await page.content();
//     expect(JSON.parse(response)).toEqual({
//       ticket_id: 3,
//       ticket_uuid: 'ghi789',
//       chat_id: 3,
//       email: 'new@example.com',
//       title: 'New Test Ticket',
//       description: 'This is a new test ticket',
//       priority: 'medium',
//       status_name: 'open',
//       chat: { chat_id: 3, user_id: 3, created_at: expect.any(Date) },
//       assignee: { user_id: 3, name: 'Bob Smith' },
//       um_status: { status_id: 1, status_name: 'open' }
//     });
//   });

//   test('should update an existing ticket', async ({ page }) => {
//     await page.goto('/tickets/1', { method: 'PUT', data: { title: 'Updated Test Ticket', description: 'This is an updated test ticket' } });
//     const response = await page.content();
//     expect(JSON.parse(response)).toEqual({
//       ticket_id: 1,
//       ticket_uuid: 'abc123',
//       chat_id: 1,
//       email: 'test@example.com',
//       title: 'Updated Test Ticket',
//       description: 'This is an updated test ticket',
//       priority: 'high',
//       status_name: 'open',
//       chat: { chat_id: 1, user_id: 1, created_at: expect.any(Date) },
//       assignee: { user_id: 1, name: 'John Doe' },
//       um_status: { status_id: 1, status_name: 'open' }
//     });
//   });

//   test('should delete a ticket', async ({ page }) => {
//     await page.goto('/tickets/1', { method: 'DELETE' });
//     const response = await page.content();
//     expect(JSON.parse(response)).toEqual({ message: 'Ticket deleted successfully' });
//   });
// });us