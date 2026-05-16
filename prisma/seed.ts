import { PrismaClient, Role, CallStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.activityLog.deleteMany();
  await prisma.note.deleteMany();
  await prisma.call.deleteMany();
  await prisma.contact.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash('Password123!', 12);

  // Create Users
  const admin = await prisma.user.create({
    data: {
      email: 'admin@outreach.com',
      password,
      firstName: 'Super',
      lastName: 'Admin',
      role: 'ADMIN',
      phone: '+1-555-0100',
    },
  });

  const agentNames = [
    'Bushra', 'Pragya', 'Aman', 'Shweta', 'Saumya', 
    'Laviza', 'Jyotsana', 'Avidha', 'Divyanshi', 'Iqra', 
    'Nandini', 'Amrita', 'Sanchita', 'Saniya', 'Shivangi', 
    'Nancy', 'Shreya', 'Kadambari', 'Kinjal'
  ];

  const agentsData = agentNames.map((name, index) => ({
    email: `${name.toLowerCase()}@outreach.com`,
    firstName: name,
    lastName: '',
    phone: `+91-555-${String(1000 + index).padStart(4, '0')}`
  }));

  const agents = [];
  for (const agentData of agentsData) {
    const agent = await prisma.user.create({
      data: { ...agentData, password, role: 'AGENT' },
    });
    agents.push(agent);
  }

  // Create Contacts
  const firstNames = ['James', 'Mary', 'Robert', 'Patricia', 'John', 'Jennifer', 'Michael', 'Linda', 'David', 'Elizabeth'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];
  const companies = ['TechCorp', 'DataFlow Inc', 'CloudBase', 'InnovateLab', 'NextGen Systems'];
  const sources = ['website', 'referral', 'linkedin', 'cold_outreach'];

  const contactsData = [];
  for (let i = 0; i < 60; i++) {
    const firstName = firstNames[i % firstNames.length];
    const lastName = lastNames[i % lastNames.length];
    contactsData.push({
      id: uuidv4(),
      firstName,
      lastName,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@example.com`,
      phone: `+1-555-${String(1000 + i).padStart(4, '0')}`,
      company: companies[i % companies.length],
      position: ['CEO', 'CTO', 'VP Sales', 'Director', 'Manager'][i % 5],
      source: sources[i % sources.length],
      assignedToId: agents[i % agents.length].id,
      tags: [['hot', 'qualified'][i % 2], ['follow-up', 'new'][i % 2]],
    });
  }
  
  await prisma.contact.createMany({
    data: contactsData
  });

  // Create Calls
  const callStatuses: CallStatus[] = ['COMPLETED', 'COMPLETED', 'FOLLOW_UP', 'INTERESTED', 'NOT_INTERESTED', 'PENDING'];
  const callNotes = [
    'Discussed product features, customer showed interest',
    'Left voicemail, will call back',
    'Customer requested follow-up next week',
    'Very interested in demo, sent over information',
    'Quick check-in call, all good',
    'Number not in service',
  ];

  const callsData = [];
  const notesData = [];

  for (let i = 0; i < 150; i++) {
    const contactIdx = i % contactsData.length;
    const agentIdx = i % agents.length;
    const daysAgo = Math.floor(Math.random() * 30);
    const callDate = new Date();
    callDate.setDate(callDate.getDate() - daysAgo);
    callDate.setHours(9 + Math.floor(Math.random() * 8), Math.floor(Math.random() * 60));

    const status = callStatuses[i % callStatuses.length];
    const duration = status === 'PENDING' ? null : 30 + Math.floor(Math.random() * 570);

    const callId = uuidv4();
    
    callsData.push({
        id: callId,
        contactId: contactsData[contactIdx].id,
        userId: agents[agentIdx].id,
        status,
        duration,
        createdAt: callDate,
        ...(status === 'FOLLOW_UP' ? { followUpAt: new Date(Date.now() + (1 + Math.floor(Math.random() * 7)) * 86400000) } : {}),
    });

    if (status !== 'PENDING') {
        notesData.push({
            id: uuidv4(),
            content: callNotes[i % callNotes.length],
            userId: agents[agentIdx].id,
            contactId: contactsData[contactIdx].id,
            callId: callId,
            createdAt: callDate
        });
    }
  }

  await prisma.call.createMany({
      data: callsData
  });

  await prisma.note.createMany({
      data: notesData
  });

  // Create Activity Logs
  const actions = ['LOGIN', 'CREATE_CALL', 'CREATE_CONTACT', 'UPDATE_CALL'];
  const logsData = [];
  
  for (const agent of agents) {
    const logCount = 3 + Math.floor(Math.random() * 5);
    for (let i = 0; i < logCount; i++) {
      const daysAgo = Math.floor(Math.random() * 14);
      const logDate = new Date();
      logDate.setDate(logDate.getDate() - daysAgo);

      logsData.push({
        userId: agent.id,
        action: actions[i % actions.length],
        entity: ['Call', 'Contact'][i % 2],
        description: `${actions[i % actions.length]} performed`,
        createdAt: logDate,
      });
    }
  }

  await prisma.activityLog.createMany({
      data: logsData
  });

  console.log('✅ Seed data created successfully!');
  console.log('📧 Admin login: admin@outreach.com / Password123!');
  console.log('📧 Agent login: bushra@outreach.com / Password123!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
