const readline = require('readline');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const askQuestion = (query) => new Promise((resolve) => rl.question(query, resolve));

// Strict execution order
const executionOrder = [
  'status',
  'sites',
  'users',
  'roles',
  'permissions',
  'rolePermissions',
  'userSiteRolePermissions',
  'authentication',
  'userProfiles',
  'faqs',
  'chats',
  'chatMessages',
  'tickets',
  'ticketMessages',
  // 'ticketAssets',
  'fileTypes',
  'providers',
  // 'oauthProviders',
  // 'oauthKeys',
  // 'features',
  // 'parentFunctionalities',
  // 'functionalities',
  // 'siteSettings',
  // 'groups',
  // 'siteUserGroups',
  'tags',
  // 'formFields',
  // 'formConfigurations',
];

async function resetSequences() {
  try {
    await prisma.$executeRaw`TRUNCATE TABLE 
      "um_user", "um_site", "um_status", "um_role", "um_permission",
      "um_role_permission", "um_user_site_role_permission", "um_authentication",
      "um_user_profile", "um_faq", "um_chat", "um_chat_message", "um_ticket",
      "um_ticket_message", "um_ticket_asset", "um_file_type", "um_provider",
      "um_oauth_provider", "um_oauth_key", "um_feature", "um_parent_functionalities",
      "um_functionalities", "um_site_setting", "um_group", "um_site_user_group",
      "um_tags", "um_form_field", "um_form_configuration"
      CASCADE;`;

    const sequences = [
      'um_user_user_id_seq',
      'um_site_site_id_seq',
      'um_status_status_id_seq',
      'um_role_role_id_seq',
      'um_permission_permission_id_seq',
      'um_role_permission_role_permission_id_seq',
      'um_user_site_role_permission_user_site_role_permission_id_seq',
      'um_authentication_auth_id_seq',
      'um_user_profile_profile_id_seq',
      'um_faq_faq_id_seq',
      'um_chat_chat_id_seq',
      'um_chat_message_message_id_seq',
      'um_ticket_ticket_id_seq',
      'um_ticket_message_message_id_seq',
      'um_ticket_asset_asset_id_seq',
      'um_file_type_file_type_id_seq',
      'um_provider_provider_id_seq',
      'um_oauth_provider_provider_id_seq',
      'um_oauth_key_key_id_seq',
      'um_feature_feature_id_seq',
      'um_parent_functionalities_pfunc_id_seq',
      'um_functionalities_func_id_seq',
      'um_group_group_id_seq',
      'um_tags_tag_id_seq',
      'um_form_field_form_field_id_seq',
      'um_form_configuration_form_configuration_id_seq',
    ];

    for (const seq of sequences) {
      await prisma.$executeRawUnsafe(`ALTER SEQUENCE "${seq}" RESTART WITH 1;`);
    }

    console.log('✅ All tables truncated and sequences reset');
    return true;
  } catch (error) {
    console.error('❌ Error resetting sequences:', error.message);
    return false;
  }
}

const seedFunctions = {
  status: async () => {
    try {
      await prisma.um_status.createMany({
        data: [
          { status_name: 'ACTIVE', status_description: 'Active status' },
          { status_name: 'INACTIVE', status_description: 'Inactive status' },
          { status_name: 'PENDING', status_description: 'Pending status' },
          { status_name: 'SUSPENDED', status_description: 'Suspended status' },
          { status_name: 'RESOLVED', status_description: 'Resolved status' },
          { status_name: 'CLOSED', status_description: 'Closed status' },
        ],
      });
      console.log('✅ Statuses created successfully');
      return true;
    } catch (error) {
      console.error('❌ Error creating statuses:', error.message);
      return false;
    }
  },

  sites: async () => {
    try {
      // First verify if status exists
      const statusExists = await prisma.um_status.findFirst({
        where: { status_id: 1 },
      });

      if (!statusExists) {
        console.error('❌ Status records must exist before creating sites');
        return false;
      }

      await prisma.um_site.createMany({
        data: [
          {
            site_name: 'Main Site',
            site_description: 'Primary demo site',
            site_api_key: 'main-api-key-123',
            status_id: 1,
          },
          {
            site_name: 'Secondary Site',
            site_description: 'Secondary demo site',
            site_api_key: 'secondary-api-key-456',
            status_id: 1,
          },
          {
            site_name: 'Test Site',
            site_description: 'Test environment site',
            site_api_key: 'test-api-key-789',
            status_id: 1,
          },
          {
            site_name: 'Development Site',
            site_description: 'Development environment site',
            site_api_key: 'dev-api-key-012',
            status_id: 1,
          },
        ],
      });
      console.log('✅ Sites created successfully');
      return true;
    } catch (error) {
      console.error('❌ Error creating sites:', error.message);
      return false;
    }
  },

  users: async () => {
    try {
      // First verify if status exists
      const statusExists = await prisma.um_status.findFirst({
        where: { status_id: 1 },
      });

      if (!statusExists) {
        console.error('❌ Status records must exist before creating users');
        return false;
      }

      const randomEmail = (count) => {
        const emailArr = [];
        for (let i = 0; i < count; i++) {
          const email = Math.random().toString(36).substring(2, 10) + '@gmail.com';
          emailArr.push({ email: email, status_id: 1 });
        }
        return emailArr;
      };

      await prisma.um_user.createMany({
        data: randomEmail(13),
        skipDuplicates: true,
      });
      console.log('✅ Users created successfully');
      return true;
    } catch (error) {
      console.error('❌ Error creating users:', error.message);
      return false;
    }
  },

  roles: async () => {
    try {
      await prisma.um_role.createMany({
        data: [
          {
            role_name: 'User_SuperAdmin',
            role_type: 'Site',
            role_description: 'Super Administrator Role',
          },
          {
            role_name: 'User_SiteOwner',
            role_type: 'Site',
            role_description: 'Owner Role',
          },
          {
            role_name: 'User_SiteAdmin',
            role_type: 'Site',
            role_description: 'Administrator Role',
          },
          {
            role_name: 'User_SiteManager',
            role_type: 'Site',
            role_description: 'Manager Role',
          },
          {
            role_name: 'User_Standard',
            role_type: 'Site',
            role_description: 'Standard Role',
          },
        ],
      });
      console.log('✅ Roles created successfully');
      return true;
    } catch (error) {
      console.error('❌ Error creating roles:', error.message);
      return false;
    }
  },

  permissions: async () => {
    try {
      await prisma.um_permission.createMany({
        data: [
          { read_access: true, update_access: true, create_access: true, delete_access: true },
          { read_access: true, update_access: true, create_access: true, delete_access: true },
          { read_access: true, update_access: true, create_access: true, delete_access: true },
          { read_access: true, update_access: true, create_access: true, delete_access: false },
          { read_access: true, update_access: false, create_access: false, delete_access: false },
        ],
      });
      console.log('✅ Permissions created successfully');
      return true;
    } catch (error) {
      console.error('❌ Error creating permissions:', error.message);
      return false;
    }
  },

  rolePermissions: async () => {
    try {
      await prisma.um_role_permission.createMany({
        data: [
          { role_id: 1, permission_id: 1 },
          { role_id: 2, permission_id: 2 },
          { role_id: 3, permission_id: 3 },
          { role_id: 4, permission_id: 4 },
          { role_id: 5, permission_id: 5 },
        ],
        skipDuplicates: true,
      });
      console.log('✅ Role permissions created successfully');
      return true;
    } catch (error) {
      console.error('❌ Error creating role permissions:', error.message);
      return false;
    }
  },

  userSiteRolePermissions: async () => {
    try {
      await prisma.um_user_site_role_permission.createMany({
        data: [
          { user_id: 1, site_id: 1, role_permission_id: 1 },
          { user_id: 1, site_id: 2, role_permission_id: 1 },
          { user_id: 1, site_id: 3, role_permission_id: 1 },
          { user_id: 1, site_id: 4, role_permission_id: 1 },
          { user_id: 2, site_id: 2, role_permission_id: 2 },
          { user_id: 3, site_id: 2, role_permission_id: 3 },
          { user_id: 4, site_id: 2, role_permission_id: 4 },
          { user_id: 5, site_id: 2, role_permission_id: 5 },
          { user_id: 6, site_id: 3, role_permission_id: 2 },
          { user_id: 7, site_id: 3, role_permission_id: 3 },
          { user_id: 8, site_id: 3, role_permission_id: 4 },
          { user_id: 9, site_id: 3, role_permission_id: 5 },
          { user_id: 10, site_id: 4, role_permission_id: 2 },
          { user_id: 11, site_id: 4, role_permission_id: 3 },
          { user_id: 12, site_id: 4, role_permission_id: 4 },
          { user_id: 13, site_id: 4, role_permission_id: 5 },
        ],
        skipDuplicates: true,
      });
      console.log('✅ User site role permissions created successfully');
      return true;
    } catch (error) {
      console.error('❌ Error creating user site role permissions:', error.message);
      return false;
    }
  },

  authentication: async () => {
    try {
      await prisma.um_authentication.createMany({
        data: Array.from({ length: 13 }, (_, i) => ({
          user_id: i + 1,
          site_id: i === 0 ? 1 : Math.ceil(i / 4) + 1,
          password: `$2b$10$hashedpass${i + 1}`,
        })),
      });
      console.log('✅ Authentication records created successfully');
      return true;
    } catch (error) {
      console.error('❌ Error creating authentication records:', error.message);
      return false;
    }
  },

  userProfiles: async () => {
    try {
      await prisma.um_user_profile.createMany({
        data: Array.from({ length: 13 }, (_, i) => ({
          profile_name: `User_${Math.random().toString(36).substring(2, 8)}`,
          status_id: 1,
          user_site_role_permission_id: i + 1,
        })),
      });
      console.log('✅ User profiles created successfully');
      return true;
    } catch (error) {
      console.error('❌ Error creating user profiles:', error.message);
      return false;
    }
  },

  faqs: async () => {
    try {
      await prisma.um_faq.createMany({
        data: [
          {
            site_id: 1,
            question: 'How do I reset my password?',
            answer:
              'Click on the "Forgot Password" link on the login page and follow the instructions sent to your email.',
            keywords: ['password', 'reset', 'login'],
            category: 'Account',
            status_id: 1,
            created_at: new Date(),
            updated_at: new Date(),
          },
          {
            site_id: 1,
            question: 'How do I contact support?',
            answer: 'You can create a support ticket or use the live chat feature during business hours.',
            keywords: ['support', 'help', 'contact'],
            category: 'Support',
            status_id: 1,
            created_at: new Date(),
            updated_at: new Date(),
          },
        ],
      });
      console.log('✅ FAQs created successfully');
      return true;
    } catch (error) {
      console.error('❌ Error creating FAQs:', error.message);
      return false;
    }
  },

  chats: async () => {
    try {
      await prisma.um_chat.createMany({
        data: Array.from({ length: 5 }, (_, i) => ({
          user_id: i + 2,
          support_id: 1,
          site_id: 1,
          status_id: 1,
          created_at: new Date(),
          updated_at: new Date(),
          socket_id: `socket-${Math.random().toString(36).substring(7)}`,
        })),
      });
      console.log('✅ Chats created successfully');
      return true;
    } catch (error) {
      console.error('❌ Error creating chats:', error.message);
      return false;
    }
  },

  chatMessages: async () => {
    try {
      await prisma.um_chat_message.createMany({
        data: Array.from({ length: 10 }, (_, i) => ({
          chat_id: Math.ceil((i + 1) / 2),
          sender_type: i % 2 === 0 ? 'user' : 'support',
          sender_id: i % 2 === 0 ? Math.ceil((i + 1) / 2) + 1 : 1,
          content: `Sample message ${i + 1}`,
          created_at: new Date(),
          socket_id: `msg-socket-${Math.random().toString(36).substring(7)}`,
        })),
      });
      console.log('✅ Chat messages created successfully');
      return true;
    } catch (error) {
      console.error('❌ Error creating chat messages:', error.message);
      return false;
    }
  },

  tickets: async () => {
    try {
      await prisma.um_ticket.createMany({
        data: Array.from({ length: 5 }, (_, i) => ({
          ticket_uuid: `TICKET-${String(i + 1).padStart(3, '0')}`,
          email: `user${i + 1}@example.com`,
          title: `Sample Ticket ${i + 1}`,
          description: `This is a sample ticket description ${i + 1}`,
          priority: i % 2 === 0 ? 'HIGH' : 'MEDIUM',
          status_id: 1,
          user_id: i + 2,
          assigned_to: 1,
          created_at: new Date(),
          updated_at: new Date(),
        })),
      });
      console.log('✅ Tickets created successfully');
      return true;
    } catch (error) {
      console.error('❌ Error creating tickets:', error.message);
      return false;
    }
  },

  ticketMessages: async () => {
    try {
      await prisma.um_ticket_message.createMany({
        data: Array.from({ length: 10 }, (_, i) => ({
          ticket_id: Math.ceil((i + 1) / 2),
          sender_type: i % 2 === 0 ? 'user' : 'support',
          sender_id: i % 2 === 0 ? Math.ceil((i + 1) / 2) + 1 : 1,
          content: `Sample ticket response ${i + 1}`,
          created_at: new Date(),
          socket_id: `ticket-msg-${Math.random().toString(36).substring(7)}`,
        })),
      });
      console.log('✅ Ticket messages created successfully');
      return true;
    } catch (error) {
      console.error('❌ Error creating ticket messages:', error.message);
      return false;
    }
  },

  fileTypes: async () => {
    try {
      await prisma.um_file_type.createMany({
        data: [
          { file_type_name: 'IMAGE' },
          { file_type_name: 'DOCUMENT' },
          { file_type_name: 'PDF' },
          { file_type_name: 'SPREADSHEET' },
        ],
      });
      console.log('✅ File types created successfully');
      return true;
    } catch (error) {
      console.error('❌ Error creating file types:', error.message);
      return false;
    }
  },

  providers: async () => {
    try {
      await prisma.um_provider.createMany({
        data: [
          { provider_name: 'LOCAL' },
          { provider_name: 'AWS' },
          { provider_name: 'AZURE' },
          { provider_name: 'GCP' },
        ],
      });
      console.log('✅ Providers created successfully');
      return true;
    } catch (error) {
      console.error('❌ Error creating providers:', error.message);
      return false;
    }
  },

  tags: async () => {
    try {
      await prisma.um_tags.createMany({
        data: [
          { tag_name: 'Important' },
          { tag_name: 'Urgent' },
          { tag_name: 'Bug' },
          { tag_name: 'Feature' },
          { tag_name: 'Documentation' },
        ],
      });
      console.log('✅ Tags created successfully');
      return true;
    } catch (error) {
      console.error('❌ Error creating tags:', error.message);
      return false;
    }
  },
};

async function main() {
  const answer = await askQuestion(
    'Would you like to:\n' +
      '1. Populate all tables\n' +
      '2. Select specific tables to populate\n' +
      'Enter your choice (1 or 2): '
  );

  let selectedTables = [];
  if (answer === '1') {
    console.log('\n📝 Populating all tables...\n');
    selectedTables = executionOrder;
  } else if (answer === '2') {
    console.log('\nAvailable tables to populate:');
    executionOrder.forEach((name, index) => {
      console.log(`${index + 1}. ${name}`);
    });

    const selected = await askQuestion(
      '\nEnter the numbers of the tables you want to populate (comma-separated, e.g., 1,3,4): '
    );

    const selectedIndices = selected.split(',').map((num) => parseInt(num.trim()) - 1);
    selectedTables = executionOrder.filter((_, index) => selectedIndices.includes(index));
  }

  // Clear existing data and reset sequences
  console.log('\n🗑️  Clearing existing data and resetting sequences...');
  const resetSuccess = await resetSequences();
  if (!resetSuccess) {
    console.error('Failed to reset sequences. Stopping process.');
    return;
  }

  // Execute seeding functions in strict order
  for (const tableName of selectedTables) {
    console.log(`\n🌱 Seeding ${tableName}...`);
    const success = await seedFunctions[tableName]();
    if (!success) {
      console.error(`\n❌ Failed to seed ${tableName}. Stopping process.`);
      break;
    }
    // Add a small delay between operations to ensure proper sequence
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  console.log('\n✨ Seeding completed!\n');
  rl.close();
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
