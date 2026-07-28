import 'dotenv/config';
import IORedis from 'ioredis';
import { Worker } from 'bullmq';
import { processReport } from './processor';
import { startMaintenance } from './maintenance';

const connection = new IORedis(process.env.REDIS_URL!, { maxRetriesPerRequest: null });
const worker = new Worker('generate-report', async (job) => processReport(String(job.data.orderId)), { connection, concurrency: Number(process.env.WORKER_CONCURRENCY ?? 5), limiter: { max: Number(process.env.WORKER_RATE_LIMIT_MAX ?? 20), duration: 1000 } });
worker.on('completed', (job, result) => console.log(JSON.stringify({ level: 'info', message: 'report_completed', jobId: job.id, result })));
worker.on('failed', (job, error) => console.error(JSON.stringify({ level: 'error', message: 'report_failed', jobId: job?.id, error: error.message })));

async function shutdown() { await worker.close(); await connection.quit(); process.exit(0); }
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
startMaintenance();
console.log(JSON.stringify({ level: 'info', message: 'worker_started', queue: 'generate-report' }));
