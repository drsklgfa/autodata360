import { Global, Inject, Injectable, Module, OnModuleDestroy } from '@nestjs/common';
import IORedis from 'ioredis';

export const REDIS = Symbol('REDIS');

@Injectable()
export class RedisLifecycle implements OnModuleDestroy {
  constructor(@Inject(REDIS) private readonly redis: IORedis) {}
  async onModuleDestroy() { await this.redis.quit(); }
}

@Global()
@Module({
  providers: [
    {
      provide: REDIS,
      useFactory: () => new IORedis(process.env.REDIS_URL!, { maxRetriesPerRequest: null }),
    },
    RedisLifecycle,
  ],
  exports: [REDIS],
})
export class RedisModule {}
