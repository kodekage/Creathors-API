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
    const hostPort = process.env.REDISCLOUD_URL.split('@')[1];
    const [host, port] = hostPort.split(':');

    return {
      host,
      port: parseInt(port),
      path: process.env.REDISCLOUD_URL,
      // password: 'mGUxUmnXeMx6w6tHobFdquEvlIKSbygK',
      // username: 'redis',
    };
  },
);
