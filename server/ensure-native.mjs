import { execSync } from 'node:child_process';

async function verifyBetterSqlite3() {
  const { default: Database } = await import('better-sqlite3');
  const testDb = new Database(':memory:');
  testDb.close();
}

try {
  await verifyBetterSqlite3();
} catch (err) {
  console.warn(
    `[Startup] better-sqlite3 потребує перезбірки під Node ${process.version}:`,
    err?.message || err
  );
  execSync('npm rebuild better-sqlite3', { stdio: 'inherit' });
}
