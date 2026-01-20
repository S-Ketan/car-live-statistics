import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function createAdminUser() {
  // Get or create admin role
  let adminRole = await prisma.role.findFirst({
    where: { name: 'admin' }
  });

  if (!adminRole) {
    adminRole = await prisma.role.create({
      data: { name: 'admin' }
    });
  }

  // Create admin user with admin role
  const hashedPassword = await bcrypt.hash('admin', 10);
  const passwordBuffer = Buffer.from(hashedPassword);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {
      role: { connect: { id: adminRole.id } }
    },
    create: {
      email: 'admin@example.com',
      password: passwordBuffer,
      name: 'Admin User',
      role: { connect: { id: adminRole.id } }
    }
  });

  console.log(`Admin user created: ${adminUser.email}`);
}

createAdminUser()
  .catch(console.error)
  .finally(() => prisma.$disconnect());