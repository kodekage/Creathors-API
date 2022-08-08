import { registerAs } from '@nestjs/config';
import { RedisConfig } from 'src/types/redis';

export const RedisConfiguration = registerAs(
  'redisConfig',
  (): RedisConfig => ({
    redisUrl: process.env.REDIS_URL,
  }),
);
