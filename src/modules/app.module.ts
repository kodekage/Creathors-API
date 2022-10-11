import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import { logConfiguration } from 'src/configs/logger';
import { FlutterwaveConfiguration } from 'src/configs/paymentProviders';
import { JwtSecretConfiguration } from '../configs/jwt';
import { MailgunConfiguration } from '../configs/mailer';
import { RedisConfiguration } from '../configs/redis';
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

@Module({
  imports: [
    AuthModule,
    UsersModule,
    WalletsModule,
    WithdrawalAccountsModule,
    ConfigModule.forRoot({
      isGlobal: true,
      load: [
        RedisConfiguration,
        MailgunConfiguration,
        JwtSecretConfiguration,
        ServiceUrlsConfiguration,
        FlutterwaveConfiguration,
        CloudinaryConfiguration,
        GoogleCloudStorageConfiguration,
      ],
    }),
    LoggerModule.forRoot(logConfiguration),
    ResourcesModule,
    TipsModule,
    RemittanceModule,
    WebhooksModule,
    AnalyticsModule,
    StoresModule,
  ],
})
export class AppModule {}
