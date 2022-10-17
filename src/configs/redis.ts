import { registerAs } from '@nestjs/config';
import { QueueRedisConfig, UtilityRedisConfig } from 'src/types/redis';

export const UtilityRedisConfiguration = registerAs(
  'utilityRedisConfig',
  (): UtilityRedisConfig => {
    return {
      redisUrl: process.env.REDIS_URL || process.env.REDISCLOUD_URL,
    };
  },
);

export const QueueRedisConfiguration = registerAs(
  'queueRedisConfig',
  (): QueueRedisConfig => {
    const hostPort = process.env.REDISCLOUD_URL.split('@');
    const creds = hostPort[0].split('//')[1];

    const [host, port] = hostPort[1].split(':');

    const [username, password] = creds.split(':');

    return {
      host,
      port: parseInt(port),
      path: process.env.REDISCLOUD_URL,
      username,
      password,
      remittanceQueueDelay: parseInt(process.env.REMITTANCE_QUEUE_DELAY),
    };
  },
);
