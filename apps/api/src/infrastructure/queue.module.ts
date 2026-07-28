import { Global, Inject, Injectable, Module, OnModuleDestroy } from '@nestjs/common';
import { Queue } from 'bullmq';
import IORedis from 'ioredis';
import { REDIS } from './redis.module';

export const REPORT_QUEUE = Symbol('REPORT_QUEUE');

@Injectable()
export class ReportQueueService {
  constructor(@Inject(REPORT_QUEUE) private readonly queue: Queue) {}
  async enqueue(orderId: string, force = false) {
    return this.queue.add('generate-report', { orderId }, {
      jobId: force ? `report-${orderId}-${Date.now()}` : `report-${orderId}`,
      attempts: 4,
      backoff: { type: 'exponential', delay: 5000 },
      removeOnComplete: 1000,
      removeOnFail: 5000,
    });
  }
}

@Injectable()
class QueueLifecycle implements OnModuleDestroy {
  constructor(@Inject(REPORT_QUEUE) private readonly queue: Queue) {}
  async onModuleDestroy() { await this.queue.close(); }
}

@Global()
@Module({
  providers: [
    {
      provide: REPORT_QUEUE,
      inject: [REDIS],
      useFactory: (redis: IORedis) => new Queue('generate-report', { connection: redis }),
    },
    ReportQueueService,
    QueueLifecycle,
  ],
  exports: [REPORT_QUEUE, ReportQueueService],
})
export class QueueModule {}
