import { CacheModule, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import * as redisStore from 'cache-manager-redis-store';
import { UtilityRedisConfig } from '../types/redis';
import { NotificationService } from '../lib/services/notification.service';
import { MailgunRepository } from '../lib/repositories/mailer/mailgun.repository';
import { RefreshTokenStrategy } from './auth/strategies/refreshTokenJwt.strategy';
import { AccessTokenStrategy } from './auth/strategies/accessTokenJwt.strategy';
import { AccessTokenAuthGuard } from './auth/guards/accessToken.guard';
import { RefreshTokenAuthGuard } from './auth/guards/refreshToken.guard';
import { PrismaRepository } from '../lib/repositories/prisma/prisma.repository';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { HttpExceptionFilter } from 'src/lib/exceptions/httpExecption.filter';
import { PrismaClientKnownErrorsExceptionFiler } from 'src/lib/exceptions/prismaException.filter';
import { Helpers } from 'src/lib/services/helpers';
import { FlutterwaveRepository } from 'src/lib/repositories/paymentProviders/flutterwave/flutterwave.repository';
import { HttpModule } from '@nestjs/axios';
import { CloudinaryRepository } from 'src/lib/repositories/mediaProcessor/cloudinary/cloudinary.repository';
import { GoogleCloudStorageRepository } from 'src/lib/repositories/mediaProcessor/gcloudStorage.repository';
import { PinoLogger } from 'nestjs-pino';
import { BullModule } from '@nestjs/bull';
import { RemittanceQueueRepository } from 'src/lib/repositories/queue/queue.repository';
import { MixpanelRepository } from 'src/lib/repositories/metrics/mixpanel.repository';
import { PaystackRepository } from 'src/lib/repositories/paymentProviders/paystack/paystack.repository';

@Module({
  imports: [
    HttpModule,
    CacheModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        store: redisStore,
        url: configService.get<UtilityRedisConfig>('utilityRedisConfig')
          .redisUrl,
      }),
      inject: [ConfigService],
    }),
    ThrottlerModule.forRoot({
      ttl: 60,
      limit: 10,
    }),
    BullModule.registerQueue({
      name: 'remittance',
      defaultJobOptions: {
        removeOnComplete: true,
      },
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
    Helpers,
    FlutterwaveRepository,
    PaystackRepository,
    CloudinaryRepository,
    GoogleCloudStorageRepository,
    ConfigService,
    PinoLogger,
    RemittanceQueueRepository,
    MixpanelRepository,
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_FILTER,
      useClass: PrismaClientKnownErrorsExceptionFiler,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
  exports: [
    PrismaRepository,
    Helpers,
    NotificationService,
    CacheModule,
    FlutterwaveRepository,
    PaystackRepository,
    CloudinaryRepository,
    GoogleCloudStorageRepository,
    ConfigService,
    PinoLogger,
    RemittanceQueueRepository,
    MixpanelRepository,
  ],
})
export class SharedModule {}
