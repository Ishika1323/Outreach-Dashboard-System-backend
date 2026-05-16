import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function check() {
  const userCount = await prisma.user.count();
  const contactCount = await prisma.contact.count();
  const callCount = await prisma.call.count();
  console.log(`Users: ${userCount}, Contacts: ${contactCount}, Calls: ${callCount}`);
}

check().catch(console.error).finally(() => prisma.$disconnect());
