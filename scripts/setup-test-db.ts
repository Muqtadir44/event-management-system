import 'dotenv/config';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';

function ensureTestDatabaseConfigured(): { testDbUrl: string; testDirectUrl: string } {
  const testDbUrl = process.env.TEST_DATABASE_URL ?? '';
  const testDirectUrl = process.env.TEST_DIRECT_URL ?? '';

  const placeholderPwd = 'REPLACE_' + 'WITH_DB_PASSWORD';
  if (
    !testDbUrl ||
    !testDirectUrl ||
    testDbUrl.includes(placeholderPwd) ||
    testDirectUrl.includes(placeholderPwd) ||
    testDbUrl.includes('aws-0-REGION') ||
    testDirectUrl.includes('aws-0-REGION')
  ) {
    console.error(
      [
        'Isolated E2E test schema is not configured yet.',
        'Open your local .env file and set TEST_DATABASE_URL and TEST_DIRECT_URL',
        'with your Supabase pooler strings targeting ?schema=e2e_test.',
      ].join('\n'),
    );
    process.exit(1);
  }

  return { testDbUrl, testDirectUrl };
}

async function main(): Promise<void> {
  const { testDbUrl, testDirectUrl } = ensureTestDatabaseConfigured();

  const prisma = new PrismaClient({
    datasources: {
      db: { url: testDirectUrl },
    },
  });

  try {
    await prisma.$executeRawUnsafe('CREATE SCHEMA IF NOT EXISTS "e2e_test";');
    console.log('Ensured PostgreSQL schema "e2e_test" exists.');
  } finally {
    await prisma.$disconnect();
  }

  const prismaCli = path.resolve('node_modules', 'prisma', 'build', 'index.js');
  execFileSync(process.execPath, [prismaCli, 'db', 'push', '--skip-generate'], {
    stdio: 'inherit',
    env: {
      ...process.env,
      DATABASE_URL: testDbUrl,
      DIRECT_URL: testDirectUrl,
    },
  });

  const postPushPrisma = new PrismaClient({
    datasources: {
      db: { url: testDirectUrl },
    },
  });

  try {
    await postPushPrisma.$executeRawUnsafe(`
      DO $$
      BEGIN
        ALTER TABLE "e2e_test"."events"
          ADD CONSTRAINT "events_capacity_positive_chk" CHECK ("capacity" > 0);
      EXCEPTION
        WHEN duplicate_object THEN NULL;
      END $$;
    `);
    await postPushPrisma.$executeRawUnsafe(`
      DO $$
      BEGIN
        ALTER TABLE "e2e_test"."events"
          ADD CONSTRAINT "events_end_after_start_chk" CHECK ("end_date_time" > "start_date_time");
      EXCEPTION
        WHEN duplicate_object THEN NULL;
      END $$;
    `);
    console.log('Verified CHECK constraints on "e2e_test"."events".');
  } finally {
    await postPushPrisma.$disconnect();
  }

  console.log('Isolated e2e_test schema synchronized cleanly.');
}

main().catch((err) => {
  console.error('Failed to setup isolated test schema:', err instanceof Error ? err.message : err);
  process.exit(1);
});
