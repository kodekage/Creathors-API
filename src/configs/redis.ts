import { registerAs } from '@nestjs/config';
import { QueueRedisConfig } from 'src/types/redis';

export const QueueRedisConfiguration = registerAs(
  'queueRedisConfig',
  (): QueueRedisConfig => {
    const hostPort = process.env.REDISCLOUD_URL.split('@')[1];
    const [host, port] = hostPort.split(':');

    return {
      host,
      port: parseInt(port),
      path: process.env.REDISCLOUD_URL,
    };
  },
);
