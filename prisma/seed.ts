import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Categories
  const conference = await prisma.category.upsert({
    where: { name: 'conference' },
    update: {},
    create: { name: 'conference' },
  });

  const focus = await prisma.category.upsert({
    where: { name: 'focus' },
    update: {},
    create: { name: 'focus' },
  });

  const lounge = await prisma.category.upsert({
    where: { name: 'lounge' },
    update: {},
    create: { name: 'lounge' },
  });

  // Rooms
  const rooms = [
    { id: 'conf-a', name: 'Conference Room A', capacity: 12, color: 'chart-1', categoryId: conference.id },
    { id: 'conf-b', name: 'Conference Room B', capacity: 8, color: 'chart-2', categoryId: conference.id },
    { id: 'focus-1', name: 'Focus Booth 1', capacity: 1, color: 'chart-3', categoryId: focus.id },
    { id: 'focus-2', name: 'Focus Booth 2', capacity: 1, color: 'chart-4', categoryId: focus.id },
    { id: 'lounge', name: 'Team Lounge', capacity: 20, color: 'chart-5', categoryId: lounge.id },
  ];

  for (const room of rooms) {
    await prisma.room.upsert({
      where: { id: room.id },
      update: {},
      create: room,
    });
  }

  // Users with hashed passwords
  const hashedPassword = await bcrypt.hash('password', 10);
  const hashedAdminPassword = await bcrypt.hash('admin', 10);

  await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      name: 'Test User',
      password: hashedPassword,
      role: 'user',
    },
  });

  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Admin User',
      password: hashedAdminPassword,
      role: 'admin',
    },
  });

  console.log('Seed data inserted');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
