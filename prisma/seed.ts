import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('Vellies@2025', 10);

  await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'geto.cloud@gmail.com',
      password: hashedPassword,
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });
}

main().finally(async () => {
  await prisma.$disconnect();
});