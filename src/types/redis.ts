export type RedisConfig = {
  redisUrl: string | undefined;
};

export type QueueRedisConfig = {
  host: string;
  port: number;
  path: string;
};
