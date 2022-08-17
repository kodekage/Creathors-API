import { CacheModule, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as redisStore from 'cache-manager-redis-store';
import { RedisConfig } from './types/redis';
import { PrismaService } from './lib/services/prisma.service';
import { LoggerModule } from 'nestjs-pino';
import { logConfiguration } from './configs/logger';
import { MailgunService } from './lib/services/mailgun.service';

@Module({
  imports: [
    LoggerModule.forRoot(logConfiguration),
    CacheModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        name: 'redis',
        store: redisStore,
        url: configService.get<RedisConfig>('redisConfig')?.redisUrl,
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [PrismaService, MailgunService],
  exports: [PrismaService, MailgunService, CacheModule],
})
export class SharedModule {}
