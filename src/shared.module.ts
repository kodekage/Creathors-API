import { CacheModule, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as redisStore from 'cache-manager-redis-store';
import { RedisConfig } from './types/redis';
import { PrismaService } from './prisma.service';

@Module({
  imports: [
    CacheModule.registerAsync({
      useFactory: async (configService: ConfigService) => ({
        name: 'redis',
        store: redisStore,
        url: configService.get<RedisConfig>('redisConfig')?.redisUrl,
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [PrismaService],
  exports: [PrismaService, CacheModule],
})
export class SharedModule {}
