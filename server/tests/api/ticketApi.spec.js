// tests/api/ticketApi.spec.js
const { test, expect } = require('@playwright/test');

test.describe('Ticket API', () => {
  test('should fetch all tickets', async ({ request }) => {
    const response = await request.get('/api/tickets');
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data).toBeInstanceOf(Array);
  });

  test('should create a new ticket', async ({ request }) => {
    const newTicket = { title: 'Test Ticket', description: 'This is a test' };
    const response = await request.post('/api/tickets', { data: newTicket });
    expect(response.status()).toBe(201);
    const data = await response.json();
    expect(data.title).toBe(newTicket.title);
  });
});
