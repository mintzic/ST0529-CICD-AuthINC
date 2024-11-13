const { test, expect } = require('@playwright/test');

test('should get all tickets', async ({ request }) => {
  console.log('Sending GET request to retrieve all tickets');

  const response = await request.get('http://localhost:3000/api/tk/', {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  console.log('Response status:', response.status());
  console.log('Response body:', await response.text());

  // check if the response status is 200 OK
  expect(response.status()).toBe(200);
});
