import { validateConfig } from './config/env.js';
import { connectDB, closeDB } from './config/db.js';
import { runScrapeJob, startScrapeCron } from './jobs/scrape.job.js';

async function main() {
  validateConfig();
  await connectDB();

  await runScrapeJob();
  const task = startScrapeCron();

  const shutdown = async () => {
    task.stop();
    await closeDB();
    process.exit(0);
  };

  process.on('SIGINT', shutdown); // Handle Ctrl+C
  process.on('SIGTERM', shutdown); // Handle docker stop and other termination signals
}

main().catch(async (error) => {
  console.error('Fatal error:', error.message);
  process.exit(1);
});
