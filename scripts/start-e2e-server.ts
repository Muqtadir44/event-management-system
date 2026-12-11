import 'dotenv/config';

const testDbUrl = process.env.TEST_DATABASE_URL ?? '';
if (!testDbUrl || !testDbUrl.includes('schema=e2e_test')) {
  console.error('TEST_DATABASE_URL targeting schema=e2e_test is required for start-e2e-server.ts');
  process.exit(1);
}

process.env.DATABASE_URL = testDbUrl;
process.env.PORT = process.env.E2E_API_PORT || '4100';
process.env.CLIENT_ORIGIN = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:5174';

async function start(): Promise<void> {
  const [{ createApp }, { env }] = await Promise.all([
    import('../server/src/app.js'),
    import('../server/src/config/env.js'),
  ]);

  const app = createApp();
  app.listen(env.PORT, '127.0.0.1', () => {
    console.log(
      `EMS E2E API server listening on http://127.0.0.1:${env.PORT} (schema=e2e_test)`,
    );
  });
}

start().catch((err) => {
  console.error('Failed to start E2E API server:', err instanceof Error ? err.message : err);
  process.exit(1);
});
