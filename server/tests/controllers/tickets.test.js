const request = require('supertest');
const app = require('../../src/app');
const prisma = require('../../src/models/prisma');

describe('Ticket Controller', () => {
  beforeEach(async () => {
    await prisma.ticket.deleteMany();
  });

  test('POST /api/tickets - creates new ticket', async () => {
    const response = await request(app).post('/api/tickets').send({
      title: 'Test Ticket',
      description: 'Test Description',
    });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('id');
  });
});
