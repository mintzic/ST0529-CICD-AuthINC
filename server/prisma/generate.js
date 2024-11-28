import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Clean up existing data if needed
  await prisma.$transaction([
    prisma.um_chat_message.deleteMany({}),
    prisma.um_chat.deleteMany({}),
    prisma.um_ticket_message.deleteMany({}),
    prisma.um_ticket.deleteMany({}),
    prisma.um_faq.deleteMany({}),
    prisma.um_functionalities.deleteMany({}),
    prisma.um_parent_functionalities.deleteMany({}),
    prisma.um_feature.deleteMany({}),
    prisma.um_user_site_role_permission.deleteMany({}),
    prisma.um_role_permission.deleteMany({}),
    prisma.um_permission.deleteMany({}),
    prisma.um_role.deleteMany({}),
    prisma.um_authentication.deleteMany({}),
    prisma.um_user.deleteMany({}),
    prisma.um_site.deleteMany({}),
    prisma.um_status.deleteMany({}),
  ])

  // Create statuses
  const statuses = await Promise.all([
    prisma.um_status.create({
      data: { status_name: 'ACTIVE', status_description: 'Active status' }
    }),
    prisma.um_status.create({
      data: { status_name: 'INACTIVE', status_description: 'Inactive status' }
    }),
    prisma.um_status.create({
      data: { status_name: 'PENDING', status_description: 'Pending status' }
    }),
    prisma.um_status.create({
      data: { status_name: 'IN_PROGRESS', status_description: 'In Progress status' }
    }),
    prisma.um_status.create({
      data: { status_name: 'RESOLVED', status_description: 'Resolved status' }
    }),
    prisma.um_status.create({
      data: { status_name: 'CLOSED', status_description: 'Closed status' }
    })
  ])

  // Create sites
  const sites = await Promise.all([
    prisma.um_site.create({
      data: {
        site_name: 'Main Site',
        site_api_key: 'api_key_123456',
        site_description: 'Main company website',
        status_id: statuses[0].status_id
      }
    }),
    prisma.um_site.create({
      data: {
        site_name: 'Support Portal',
        site_api_key: 'api_key_789012',
        site_description: 'Customer support portal',
        status_id: statuses[0].status_id
      }
    })
  ])

  // Create users
  const users = await Promise.all([
    prisma.um_user.create({
      data: {
        email: 'admin@example.com',
        status_id: statuses[0].status_id
      }
    }),
    prisma.um_user.create({
      data: {
        email: 'support@example.com',
        status_id: statuses[0].status_id
      }
    }),
    prisma.um_user.create({
      data: {
        email: 'user1@example.com',
        status_id: statuses[0].status_id
      }
    })
  ])

  // Create authentications
  await Promise.all([
    prisma.um_authentication.create({
      data: {
        user_id: users[0].user_id,
        site_id: sites[0].site_id,
        password: '$2a$10$encrypted_password_hash1'
      }
    }),
    prisma.um_authentication.create({
      data: {
        user_id: users[1].user_id,
        site_id: sites[1].site_id,
        password: '$2a$10$encrypted_password_hash2'
      }
    })
  ])

  // Create roles
  const roles = await Promise.all([
    prisma.um_role.create({
      data: {
        role_name: 'Admin',
        role_description: 'Full system access',
        role_type: 'SYSTEM'
      }
    }),
    prisma.um_role.create({
      data: {
        role_name: 'Support Agent',
        role_description: 'Customer support access',
        role_type: 'SUPPORT'
      }
    }),
    prisma.um_role.create({
      data: {
        role_name: 'User',
        role_description: 'Regular user access',
        role_type: 'USER'
      }
    })
  ])

  // Create permissions
  const permissions = await Promise.all([
    prisma.um_permission.create({
      data: {
        read_access: true,
        update_access: true,
        create_access: true,
        delete_access: true
      }
    }),
    prisma.um_permission.create({
      data: {
        read_access: true,
        update_access: true,
        create_access: true,
        delete_access: false
      }
    })
  ])

  // Create role permissions
  const rolePermissions = await Promise.all([
    prisma.um_role_permission.create({
      data: {
        role_id: roles[0].role_id,
        permission_id: permissions[0].permission_id
      }
    }),
    prisma.um_role_permission.create({
      data: {
        role_id: roles[1].role_id,
        permission_id: permissions[1].permission_id
      }
    })
  ])

  // Create tickets
  const tickets = await Promise.all([
    prisma.um_ticket.create({
      data: {
        ticket_uuid: 'TKT-001',
        email: 'user1@example.com',
        title: 'Login Issue',
        description: 'Unable to login to the system',
        priority: 'MEDIUM',
        status_id: statuses[3].status_id,
        user_id: users[2].user_id,
        assigned_to: users[1].user_id
      }
    }),
    prisma.um_ticket.create({
      data: {
        ticket_uuid: 'TKT-002',
        email: 'user1@example.com',
        title: 'Password Reset',
        description: 'Need help resetting password',
        priority: 'LOW',
        status_id: statuses[4].status_id,
        user_id: users[2].user_id,
        assigned_to: users[1].user_id
      }
    })
  ])

  // Create ticket messages
  await Promise.all([
    prisma.um_ticket_message.create({
      data: {
        ticket_id: tickets[0].ticket_id,
        sender_type: 'USER',
        sender_id: users[2].user_id,
        content: 'I cannot access my account since yesterday'
      }
    }),
    prisma.um_ticket_message.create({
      data: {
        ticket_id: tickets[0].ticket_id,
        sender_type: 'SUPPORT',
        sender_id: users[1].user_id,
        content: 'Please try clearing your browser cache'
      }
    })
  ])

  // Create chats
  const chats = await Promise.all([
    prisma.um_chat.create({
      data: {
        user_id: users[2].user_id,
        site_id: sites[1].site_id,
        support_id: users[1].user_id,
        status_id: statuses[3].status_id
      }
    })
  ])

  // Create chat messages
  await Promise.all([
    prisma.um_chat_message.create({
      data: {
        chat_id: chats[0].chat_id,
        sender_type: 'USER',
        sender_id: users[2].user_id,
        content: 'Hello, I need help with my account'
      }
    }),
    prisma.um_chat_message.create({
      data: {
        chat_id: chats[0].chat_id,
        sender_type: 'SUPPORT',
        sender_id: users[1].user_id,
        content: 'Hi, I\'d be happy to help. What seems to be the issue?'
      }
    })
  ])

  // Create FAQs
  await Promise.all([
    prisma.um_faq.create({
      data: {
        site_id: sites[1].site_id,
        question: 'How do I reset my password?',
        answer: 'Click on the "Forgot Password" link on the login page and follow the instructions.',
        keywords: ['password', 'reset', 'login'],
        category: 'Account',
        status_id: statuses[0].status_id
      }
    }),
    prisma.um_faq.create({
      data: {
        site_id: sites[1].site_id,
        question: 'How do I submit a support ticket?',
        answer: 'Click on the "Support" tab and select "Create New Ticket".',
        keywords: ['ticket', 'support', 'help'],
        category: 'Support',
        status_id: statuses[0].status_id
      }
    })
  ])

  console.log('Seed data has been created successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })