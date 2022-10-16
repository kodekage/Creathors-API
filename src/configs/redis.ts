import { registerAs } from '@nestjs/config';
import { QueueRedisConfig, RedisConfig } from 'src/types/redis';

export const RedisConfiguration = registerAs(
  'redisConfig',
  (): RedisConfig => ({
    redisUrl: process.env.REDIS_URL,
  }),
);

export const QueueRedisConfiguration = registerAs(
  'queueRedisConfig',
  (): QueueRedisConfig => {
    // const hostPort = process.env.REDIS_URL.split('@')[1];
    // const [host, port] = hostPort.split(':');

    return {
      host: process.env.REDIS_HOST,
      port: parseInt(process.env.REDIS_PORT),
      path: process.env.REDIS_URL,
    };
  },
);
