import 'dotenv/config';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { saveServerSnapshot, collectUserData } from '../src/utils/serverDataCollector.js';
import { getAdminSecret } from '../src/routes/admin.js';

const targetUser = process.argv[2] || null;

async function main() {
  const port = Number(process.env.PORT || 5000);
  const apiUrl = `http://127.0.0.1:${port}/api/admin`;

  // If the server is already running, collect via the live admin API so we don't collide on WiredTiger lock
  try {
    const headers = { 'x-admin-secret': getAdminSecret() };
    if (targetUser) {
      const res = await fetch(`${apiUrl}/users/${encodeURIComponent(targetUser)}/data`, { headers });
      if (res.ok) {
        const data = await res.json();
        console.log(JSON.stringify(data, null, 2));
        return;
      }
    } else {
      const res = await fetch(`${apiUrl}/snapshot`, { method: 'POST', headers });
      if (res.ok) {
        const saved = await res.json();
        console.log('Collected live server snapshot:', saved);
        return;
      }
    }
  } catch {
    // Live server not running; open persistent DB directly below
  }

  await connectDatabase();
  try {
    if (targetUser) {
      const userData = await collectUserData(targetUser);
      if (!userData) {
        console.error(`User "${targetUser}" not found.`);
        process.exitCode = 1;
      } else {
        console.log(JSON.stringify(userData, null, 2));
      }
    } else {
      const saved = await saveServerSnapshot();
      console.log('Saved server-side data snapshot:');
      console.log('  Latest file :', saved.latestPath);
      console.log('  Archive file:', saved.archivePath);
      console.table(saved.summary);
    }
  } finally {
    await disconnectDatabase();
  }
}

main().catch((err) => {
  console.error('Server data collection failed:', err);
  process.exit(1);
});
