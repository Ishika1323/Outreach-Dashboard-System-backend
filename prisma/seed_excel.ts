import { PrismaClient, Role, CallStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import * as XLSX from 'xlsx';
import * as path from 'path';

const prisma = new PrismaClient();

async function main() {
  console.log('📊 Integrating Excel data...');

  const filePath = path.join(__dirname, '../../Calling_Team_Dashboard_Report.xlsx');
  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const rawData: any[] = XLSX.utils.sheet_to_json(worksheet);

  // Skip the header row (index 0)
  const rows = rawData.slice(1);

  // Clean existing data in a transaction to handle pooler connection issues
  await prisma.$transaction([
    prisma.activityLog.deleteMany(),
    prisma.note.deleteMany(),
    prisma.call.deleteMany(),
    prisma.contact.deleteMany(),
    prisma.refreshToken.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  const password = await bcrypt.hash('Password123!', 12);

  // Create Admin
  await prisma.user.create({
    data: {
      id: uuidv4(),
      email: 'admin@outreach.com',
      password,
      firstName: 'Super',
      lastName: 'Admin',
      role: 'ADMIN',
    },
  });

  const usersMap = new Map<string, string>(); // Name -> ID

  // Add the 19 team members provided earlier
  const teamNames = [
    'Bushra', 'Pragya', 'Aman', 'Shweta', 'Saumya', 
    'Laviza', 'Jyotsana', 'Avidha', 'Divyanshi', 'Iqra', 
    'Nandini', 'Amrita', 'Sanchita', 'Saniya', 'Shivangi', 
    'Nancy', 'Shreya', 'Kadambari', 'Kinjal'
  ];

  for (const name of teamNames) {
    const userId = uuidv4();
    await prisma.user.create({
      data: {
        id: userId,
        email: `${name.toLowerCase()}@outreach.com`,
        password,
        firstName: name,
        lastName: '',
        role: 'AGENT',
      }
    });
    usersMap.set(name, userId);
  }

  // Process Rows from Excel
  for (const row of rows) {
    const dateStr = row['Calling Team - Final Per Day Report'];
    const callerName = row['__EMPTY'];
    const totalCalls = parseInt(row['__EMPTY_1'] || '0');
    const connectedCalls = parseInt(row['__EMPTY_2'] || '0');
    const interestedLeads = parseInt(row['__EMPTY_3'] || '0');
    const followUps = parseInt(row['__EMPTY_4'] || '0');
    const meetingsFixed = parseInt(row['__EMPTY_5'] || '0');

    if (!callerName || callerName === 'Caller Name') continue;

    // Create User if not exists
    if (!usersMap.has(callerName)) {
      const userId = uuidv4();
      await prisma.user.create({
        data: {
          id: userId,
          email: `${callerName.toLowerCase().replace(/\s+/g, '')}@outreach.com`,
          password,
          firstName: callerName,
          lastName: '',
          role: 'AGENT',
        }
      });
      usersMap.set(callerName, userId);
    }

    const userId = usersMap.get(callerName)!;
    
    // Parse Date (Format: DD-MM-YYYY)
    const [day, month, year] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);

    // Create Contacts and Calls to match the numbers
    const contactsData = [];
    const callsData = [];
    
    for (let i = 0; i < totalCalls; i++) {
      const contactId = uuidv4();
      contactsData.push({
        id: contactId,
        firstName: `Lead ${i + 1}`,
        lastName: `from ${dateStr}`,
        email: `lead${i}${userId.slice(0, 4)}@example.com`,
        assignedToId: userId,
        tags: [],
      });

      let status: CallStatus = 'NOT_INTERESTED';
      if (i < meetingsFixed) status = 'INTERESTED'; // Map meetings to interested for now
      else if (i < interestedLeads) status = 'INTERESTED';
      else if (i < followUps + interestedLeads) status = 'FOLLOW_UP';
      else if (i < connectedCalls) status = 'COMPLETED';
      else status = 'PENDING';

      callsData.push({
        id: uuidv4(),
        contactId: contactId,
        userId: userId,
        status: status,
        duration: i < connectedCalls ? 60 + Math.floor(Math.random() * 300) : null,
        createdAt: date,
      });
    }

    await prisma.contact.createMany({ data: contactsData });
    await prisma.call.createMany({ data: callsData });
  }

  console.log('✅ Excel data integrated successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error integrating data:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
