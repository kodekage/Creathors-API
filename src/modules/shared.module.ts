import { CacheModule, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as redisStore from 'cache-manager-redis-store';
import { RedisConfig } from '../types/redis';
import { NotificationService } from '../lib/services/notification.service';
import { MailgunRepository } from '../lib/repositories/mailer/mailgun.repository';
import { RefreshTokenStrategy } from './auth/strategies/refreshTokenJwt.strategy';
import { AccessTokenStrategy } from './auth/strategies/accessTokenJwt.strategy';
import { AccessTokenAuthGuard } from './auth/guards/accessToken.guard';
import { RefreshTokenAuthGuard } from './auth/guards/refreshToken.guard';
import { PrismaRepository } from '../lib/repositories/prisma/prisma.repository';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { HttpExceptionFilter } from 'src/lib/exceptions/httpExecption.filter';
import { PrismaClientKnownErrorsExceptionFiler } from 'src/lib/exceptions/prismaException.filter';
import { ApiResponseInterceptor } from 'src/lib/interceptors/response.interceptor';
import { FlutterwaveModule } from './paymentProviders/flutterwave/flutterwave.module';
import { Helpers } from 'src/lib/constants/helpers';

@Module({
  imports: [
    CacheModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        name: 'redis',
        store: redisStore,
        url: configService.get<RedisConfig>('redisConfig')?.redisUrl,
      }),
      inject: [ConfigService],
    }),
    FlutterwaveModule,
  ],
  providers: [
    PrismaRepository,
    NotificationService,
    MailgunRepository,
    RefreshTokenStrategy,
    AccessTokenStrategy,
    RefreshTokenAuthGuard,
    AccessTokenAuthGuard,
    Helpers,
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_FILTER,
      useClass: PrismaClientKnownErrorsExceptionFiler,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ApiResponseInterceptor,
    },
  ],
  exports: [
    PrismaRepository,
    Helpers,
    NotificationService,
    CacheModule,
    FlutterwaveModule,
  ],
})
export class SharedModule {}
