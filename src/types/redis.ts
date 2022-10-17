export type UtilityRedisConfig = {
  redisUrl: string | undefined;
};

export type QueueRedisConfig = {
  host: string;
  port: number;
  path: string;
  username: string;
  password: string;
  remittanceQueueDelay: number;
};
