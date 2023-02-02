import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import { logConfiguration } from 'src/configs/logger';
import {
  FlutterwaveConfiguration,
  PaystackConfiguration,
} from 'src/configs/paymentProviders';
import { JwtSecretConfiguration } from '../configs/jwt';
import { MailgunConfiguration } from '../configs/mailer';
import {
  QueueRedisConfiguration,
  UtilityRedisConfiguration,
} from '../configs/redis';
import { ServiceUrlsConfiguration } from '../configs/serviceUrls';
import { WalletsModule } from './accounts/wallets/wallets.module';
import { WithdrawalAccountsModule } from './accounts/withdrawals/withdrawals.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ResourcesModule } from './resources/resources.module';
import { TipsModule } from './tips/tips.module';
import { RemittanceModule } from './remittance/remittance.module';
import { WebhooksModule } from './webhooks/webhooks.module';
import {
  CloudinaryConfiguration,
  GoogleCloudStorageConfiguration,
} from 'src/configs/media';
import { AnalyticsModule } from './analytics/analytics.module';
import { StoresModule } from './stores/stores.module';
import { BullModule } from '@nestjs/bull';
import { QueueRedisConfig } from 'src/types/redis';
import { MixPanelConfiguration } from 'src/configs/metrics';
import { OrdersModule } from './orders/orders.module';
import { CustomersModule } from './customers/customers.module';

@Module({
  imports: [
    AuthModule,
    UsersModule,
    WalletsModule,
    WithdrawalAccountsModule,
    ConfigModule.forRoot({
      isGlobal: true,
      load: [
        MailgunConfiguration,
        JwtSecretConfiguration,
        ServiceUrlsConfiguration,
        FlutterwaveConfiguration,
        PaystackConfiguration,
        CloudinaryConfiguration,
        GoogleCloudStorageConfiguration,
        QueueRedisConfiguration,
        UtilityRedisConfiguration,
        MixPanelConfiguration,
      ],
    }),
    LoggerModule.forRoot(logConfiguration),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        name: 'remittance',
        redis: {
          host: configService.get<QueueRedisConfig>('queueRedisConfig').host,
          port: configService.get<QueueRedisConfig>('queueRedisConfig').port,
          username:
            configService.get<QueueRedisConfig>('queueRedisConfig').username,
          password:
            configService.get<QueueRedisConfig>('queueRedisConfig').password,
        },
      }),
      inject: [ConfigService],
    }),
    ResourcesModule,
    TipsModule,
    RemittanceModule,
    WebhooksModule,
    AnalyticsModule,
    StoresModule,
    OrdersModule,
    CustomersModule,
  ],
})
export class AppModule {}
