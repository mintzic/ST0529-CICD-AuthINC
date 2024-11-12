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