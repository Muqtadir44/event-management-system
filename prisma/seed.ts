import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient, Role } from '@prisma/client';

function ensureConfiguredDatabase(): void {
  const url = process.env.DATABASE_URL ?? '';
  if (
    !url ||
    url.includes('REPLACE_WITH_DB_PASSWORD') ||
    url.includes('aws-0-REGION')
  ) {
    console.error(
      [
        'Database connection is not configured yet.',
        'Open your local .env file and replace DATABASE_URL and DIRECT_URL',
        'with the Transaction Pooler (6543) and Session Pooler (5432) strings',
        'from Supabase Dashboard -> Connect -> ORMs -> Prisma.',
      ].join('\n'),
    );
    process.exit(1);
  }
}

async function main(): Promise<void> {
  ensureConfiguredDatabase();

  const prisma = new PrismaClient();

  try {
    const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@ems.local').trim().toLowerCase();
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'AdminPass123!';
    const userEmail = (process.env.SEED_USER_EMAIL || 'user@ems.local').trim().toLowerCase();
    const userPassword = process.env.SEED_USER_PASSWORD || 'UserPass123!';

    const [adminHash, userHash] = await Promise.all([
      bcrypt.hash(adminPassword, 12),
      bcrypt.hash(userPassword, 12),
    ]);

    const admin = await prisma.user.upsert({
      where: { email: adminEmail },
      update: {
        name: 'EMS Demo Admin',
        passwordHash: adminHash,
        role: Role.ADMIN,
      },
      create: {
        id: '00000000-0000-4000-8000-000000000001',
        name: 'EMS Demo Admin',
        email: adminEmail,
        passwordHash: adminHash,
        role: Role.ADMIN,
      },
    });

    const standardUser = await prisma.user.upsert({
      where: { email: userEmail },
      update: {
        name: 'EMS Standard User',
        passwordHash: userHash,
        role: Role.USER,
      },
      create: {
        id: '00000000-0000-4000-8000-000000000002',
        name: 'EMS Standard User',
        email: userEmail,
        passwordHash: userHash,
        role: Role.USER,
      },
    });

    const now = Date.now();
    const hourMs = 60 * 60 * 1000;
    const dayMs = 24 * hourMs;

    const sampleEvents = [
      {
        id: '00000000-0000-4000-8000-000000000101',
        title: 'AI-Assisted Software Testing Symposium',
        description:
          'Graduate seminar covering Playwright POM, bidirectional RTM verification, and defect triage workflows.',
        startDateTime: new Date(now + 7 * dayMs),
        endDateTime: new Date(now + 7 * dayMs + 3 * hourMs),
        venue: 'Main Auditorium, Block A',
        capacity: 150,
        isCancelled: false,
      },
      {
        id: '00000000-0000-4000-8000-000000000102',
        title: 'Playwright Automation Workshop',
        description:
          'Hands-on session on role-based locators, API authorization assertions, and trace analysis.',
        startDateTime: new Date(now + 21 * dayMs),
        endDateTime: new Date(now + 21 * dayMs + 4 * hourMs),
        venue: 'Software Engineering Lab 3',
        capacity: 40,
        isCancelled: false,
      },
      {
        id: '00000000-0000-4000-8000-000000000103',
        title: 'Live QA Sprint Review',
        description:
          'Ongoing sprint checkpoint reviewing test execution coverage and open defect severity.',
        startDateTime: new Date(now - 1 * hourMs),
        endDateTime: new Date(now + 3 * hourMs),
        venue: 'Seminar Room 204',
        capacity: 30,
        isCancelled: false,
      },
      {
        id: '00000000-0000-4000-8000-000000000104',
        title: 'Requirements & Risk Modeling Clinic',
        description:
          'Completed workshop on boundary value analysis, equivalence partitioning, and decision tables.',
        startDateTime: new Date(now - 14 * dayMs),
        endDateTime: new Date(now - 14 * dayMs + 3 * hourMs),
        venue: 'Conference Hall B',
        capacity: 80,
        isCancelled: false,
      },
      {
        id: '00000000-0000-4000-8000-000000000105',
        title: 'Legacy Manual QA Roundtable',
        description:
          'Cancelled session replaced by the automated Playwright regression demonstration.',
        startDateTime: new Date(now + 10 * dayMs),
        endDateTime: new Date(now + 10 * dayMs + 2 * hourMs),
        venue: 'Room 102',
        capacity: 25,
        isCancelled: true,
      },
    ];

    for (const evt of sampleEvents) {
      await prisma.event.upsert({
        where: { id: evt.id },
        update: {
          title: evt.title,
          description: evt.description,
          startDateTime: evt.startDateTime,
          endDateTime: evt.endDateTime,
          venue: evt.venue,
          capacity: evt.capacity,
          isCancelled: evt.isCancelled,
          createdById: admin.id,
        },
        create: {
          ...evt,
          createdById: admin.id,
        },
      });
    }

    const [userCount, eventCount] = await Promise.all([
      prisma.user.count(),
      prisma.event.count(),
    ]);

    console.log(
      `Seed complete: users=${userCount} (admin=${admin.email}, user=${standardUser.email}), events=${eventCount}`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('Seed failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
