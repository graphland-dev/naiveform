import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { ConnectionOptions } from 'bullmq';
import { createRedisConnectionOptions } from '@/common/redis/redis-connection.util';

@Injectable()
export class RedisService {
  constructor(private readonly configService: ConfigService) {}

  getUrl(): string {
    return this.configService.get<string>('redis.url')!;
  }

  getBullMqConnectionOptions(): ConnectionOptions {
    return createRedisConnectionOptions(this.getUrl());
  }
}
