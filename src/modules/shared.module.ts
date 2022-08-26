import { CacheModule, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as redisStore from 'cache-manager-redis-store';
import { RedisConfig } from '../types/redis';
import { LoggerModule } from 'nestjs-pino';
import { logConfiguration } from '../configs/logger';
import { NotificationService } from '../lib/services/notification.service';
import { MailgunRepository } from '../lib/repositories/mailer/mailgun.repository';
import { RefreshTokenStrategy } from './auth/strategies/refreshTokenJwt.strategy';
import { AccessTokenStrategy } from './auth/strategies/accessTokenJwt.strategy';
import { AccessTokenAuthGuard } from './auth/guards/accessToken.guard';
import { RefreshTokenAuthGuard } from './auth/guards/refreshToken.guard';
import { PrismaRepository } from '../lib/repositories/prisma/prisma.repository';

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
  providers: [
    PrismaRepository,
    NotificationService,
    MailgunRepository,
    RefreshTokenStrategy,
    AccessTokenStrategy,
    RefreshTokenAuthGuard,
    AccessTokenAuthGuard,
  ],
  exports: [PrismaRepository, NotificationService, CacheModule],
})
export class SharedModule {}
