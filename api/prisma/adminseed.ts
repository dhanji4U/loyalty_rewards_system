import { PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

async function seed() {
  try {
    // Create Admin with Role.ADMIN
    await prisma.admin.createMany({
      data: [
        {
          name: 'Super Admin',
          email: 'admin@example.com',
          country_code: '+91',
          phone: '9876543210',
          password: '$2b$10$exampleHashedPassword1234567890', // Replace with actual hashed password
          role: Role.ADMIN,
          permissions: {}, // Empty for ADMIN as they typically have full access
          profile_image: 'default.jpg',
          login_status: 'Online',
          last_login: new Date(),
          is_active: true,
          is_deleted: false,
        },
        {
          name: 'John Admin',
          email: 'john.admin@example.com',
          country_code: '+1',
          phone: '1234567890',
          password: '$2b$10$exampleHashedPassword0987654321', // Replace with actual hashed password
          role: Role.ADMIN,
          permissions: {},
          profile_image: 'default.jpg',
          login_status: 'Offline',
          last_login: new Date(),
          is_active: true,
          is_deleted: false,
        },
      ],
      skipDuplicates: true, // Prevents duplicate entries based on unique constraints
    });

    console.log('Admin seed data created successfully');
  } catch (error) {
    console.error('Error seeding admin data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});