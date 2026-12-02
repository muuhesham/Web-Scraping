import { validateConfig } from './config/env.js';
import { connectDB, closeDB } from './db/db.js';
import { runScrapeJob, startScrapeCron } from './jobs/scrape.job.js';

async function main() {
  validateConfig();
  await connectDB();

  // Run once on startup, then automatically every 15 minutes
  await runScrapeJob();
  const task = startScrapeCron();

  const shutdown = async () => {
    task.stop();
    await closeDB();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch(async (error) => {
  console.error('Fatal error:', error.message);
  await closeDB().catch(() => {});
  process.exit(1);
});
