import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient, Role } from '@prisma/client';

const testDbUrl = process.env.TEST_DATABASE_URL ?? '';
if (!testDbUrl || !testDbUrl.includes('schema=e2e_test')) {
  throw new Error('TEST_DATABASE_URL targeting schema=e2e_test is required for dbReset.ts');
}

export const SEED_ADMIN = {
  name: 'E2E Demo Admin',
  email: (process.env.SEED_ADMIN_EMAIL || 'admin@ems.local').trim().toLowerCase(),
  password: process.env.SEED_ADMIN_PASSWORD || 'AdminPass123!',
};

export const SEED_USER = {
  name: 'E2E Standard User',
  email: (process.env.SEED_USER_EMAIL || 'user@ems.local').trim().toLowerCase(),
  password: process.env.SEED_USER_PASSWORD || 'UserPass123!',
};

export const BASELINE_EVENT_TITLES = {
  upcomingPrimary: 'E2E Upcoming Symposium',
  upcomingSecondary: 'E2E Playwright Workshop',
  completed: 'E2E Past QA Clinic',
  cancelled: 'E2E Cancelled Roundtable',
} as const;

let prismaInstance: PrismaClient | null = null;
let cachedAdminHash: string | null = null;
let cachedUserHash: string | null = null;

function getE2ePrisma(): PrismaClient {
  if (!prismaInstance) {
    prismaInstance = new PrismaClient({
      datasources: {
        db: { url: testDbUrl },
      },
    });
  }
  return prismaInstance;
}

export async function resetE2eDatabase(options: { seedEvents?: boolean } = {}): Promise<void> {
  const { seedEvents = true } = options;
  const prisma = getE2ePrisma();

  if (!cachedAdminHash) {
    cachedAdminHash = await bcrypt.hash(SEED_ADMIN.password, 10);
  }
  if (!cachedUserHash) {
    cachedUserHash = await bcrypt.hash(SEED_USER.password, 10);
  }

  await prisma.event.deleteMany();
  await prisma.user.deleteMany();

  const admin = await prisma.user.create({
    data: {
      id: '00000000-0000-4000-8000-000000000001',
      name: SEED_ADMIN.name,
      email: SEED_ADMIN.email,
      passwordHash: cachedAdminHash,
      role: Role.ADMIN,
    },
  });

  await prisma.user.create({
    data: {
      id: '00000000-0000-4000-8000-000000000002',
      name: SEED_USER.name,
      email: SEED_USER.email,
      passwordHash: cachedUserHash,
      role: Role.USER,
    },
  });

  if (seedEvents) {
    const now = Date.now();
    const hourMs = 60 * 60 * 1000;
    const dayMs = 24 * hourMs;

    await prisma.event.createMany({
      data: [
        {
          id: '00000000-0000-4000-8000-000000000201',
          title: BASELINE_EVENT_TITLES.upcomingPrimary,
          description: 'Primary upcoming conference for E2E verification.',
          startDateTime: new Date(now + 7 * dayMs),
          endDateTime: new Date(now + 7 * dayMs + 3 * hourMs),
          venue: 'Main Auditorium',
          capacity: 150,
          isCancelled: false,
          createdById: admin.id,
        },
        {
          id: '00000000-0000-4000-8000-000000000202',
          title: BASELINE_EVENT_TITLES.upcomingSecondary,
          description: 'Hands-on POM automation workshop.',
          startDateTime: new Date(now + 14 * dayMs),
          endDateTime: new Date(now + 14 * dayMs + 2 * hourMs),
          venue: 'Lab 202',
          capacity: 45,
          isCancelled: false,
          createdById: admin.id,
        },
        {
          id: '00000000-0000-4000-8000-000000000203',
          title: BASELINE_EVENT_TITLES.completed,
          description: 'Past completed session.',
          startDateTime: new Date(now - 10 * dayMs),
          endDateTime: new Date(now - 10 * dayMs + 2 * hourMs),
          venue: 'Seminar Room B',
          capacity: 60,
          isCancelled: false,
          createdById: admin.id,
        },
        {
          id: '00000000-0000-4000-8000-000000000204',
          title: BASELINE_EVENT_TITLES.cancelled,
          description: 'Cancelled roundtable session.',
          startDateTime: new Date(now + 10 * dayMs),
          endDateTime: new Date(now + 10 * dayMs + 2 * hourMs),
          venue: 'Room 105',
          capacity: 25,
          isCancelled: true,
          createdById: admin.id,
        },
      ],
    });
  }
}

export async function disconnectE2eDb(): Promise<void> {
  if (prismaInstance) {
    await prismaInstance.$disconnect();
    prismaInstance = null;
  }
}
