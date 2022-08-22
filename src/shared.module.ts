import { CacheModule, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as redisStore from 'cache-manager-redis-store';
import { RedisConfig } from './types/redis';
import { PrismaService } from './lib/services/prisma.service';
import { LoggerModule } from 'nestjs-pino';
import { logConfiguration } from './configs/logger';
import { NotificationService } from './lib/services/notification.service';
import { MailgunRepository } from './lib/repositories/mailer/mailgun.repository';
import { RefreshTokenStrategy } from './modules/auth/strategies/refreshTokenJwt.strategy';
import { AccessTokenStrategy } from './modules/auth/strategies/accessTokenJwt.strategy';
import { AccessTokenAuthGuard } from './modules/auth/guards/accessToken.guard';
import { RefreshTokenAuthGuard } from './modules/auth/guards/refreshToken.guard';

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
    PrismaService,
    NotificationService,
    MailgunRepository,
    RefreshTokenStrategy,
    AccessTokenStrategy,
    RefreshTokenAuthGuard,
    AccessTokenAuthGuard,
  ],
  exports: [PrismaService, NotificationService, CacheModule],
})
export class SharedModule {}
