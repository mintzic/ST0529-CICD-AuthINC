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

test('should get unique ticket', async ({ request }) => {
  console.log('Sending GET request to retrieve unique ticket');

  const response = await request.get('http://localhost:3000/api/tk/1', {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  console.log('Response status:', response.status());
  console.log('Response body:', await response.text());

  // check if the response status is 200 OK or 404 if ticket is not found
  expect(response.status()).toBe(200);
});

test('should create a new ticket', async ({ request }) => {
  console.log('Sending POST request to post a new ticket');

  // define ticket data
  const data = {
    ticket_uuid: '123e4567-e89b-12d3-a456-426614174005',
    chat_id: 242,
    email: 'user6@example.com',
    title: 'Account Suspension Issue',
    description: 'User reports that their account is suspended without notice.',
    priority: 'MEDIUM',
    status_id: 1,
    created_at: new Date(),
    updated_at: new Date(),
    resolved_at: null,
  };

  const response = await request.post('http://localhost:3000/api/tk/', {
    headers: {
      'Content-Type': 'application/json',
    },
    data,
  });

  console.log('Response status:', response.status());
  console.log('Response body:', await response.text()); // or await response.json()

  expect(response.status()).toBe(201); // continue with the expected behavior
});

// test('should update an existing ticket', async ({ request }) => {
//   const ticketId = 1; // Assuming ticket with ID 1 exists
//   const token = 'your-jwt-token-here'; // Replace with valid JWT

//   const response = await request.put(`http://localhost:3000/api/tk/${ticketId}`, {
//     headers: {
//       'Content-Type': 'application/json',
//       Authorization: `Bearer ${token}`,
//     },
//     data: {
//       title: 'Updated Ticket Title', // Example update data
//       description: 'Updated ticket description',
//       priority: 'HIGH', // New priority
//       status_id: 2, // Assuming status_id 2 exists
//     },
//   });

//   console.log('Response status:', response.status());
//   console.log('Response body:', await response.text());

//   // Check if the response status is 200 OK (successful update)
//   expect(response.status()).toBe(200);

//   // Optionally, check if the response contains the updated data
//   const responseBody = await response.json();
//   expect(responseBody).toHaveProperty('title', 'Updated Ticket Title');
// });

// test('should delete an existing ticket', async ({ request }) => {
//   const ticketId = 1; // Assuming ticket with ID 1 exists
//   const token = 'your-jwt-token-here'; // Replace with valid JWT

//   const response = await request.delete(`http://localhost:3000/api/tk/${ticketId}`, {
//     headers: {
//       'Content-Type': 'application/json',
//       Authorization: `Bearer ${token}`,
//     },
//   });

//   console.log('Response status:', response.status());
//   console.log('Response body:', await response.text());

//   // Check if the response status is 200 OK (successful deletion)
//   expect(response.status()).toBe(200);

//   // Optionally, check if the response confirms deletion
//   const responseBody = await response.json();
//   expect(responseBody).toHaveProperty('message', 'Ticket deleted successfully');
// });
