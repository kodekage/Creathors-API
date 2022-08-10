import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtSecretConfiguration } from './configs/jwt';
import { MailgunConfiguration } from './configs/mailer';
import { RedisConfiguration } from './configs/redis';
import { ServiceUrlsConfiguration } from './configs/serviceUrls';
import { AuthModule } from './modules/auth/auth.module';

@Module({
  imports: [
    AuthModule,
    ConfigModule.forRoot({
      isGlobal: true,
      load: [
        RedisConfiguration,
        MailgunConfiguration,
        JwtSecretConfiguration,
        ServiceUrlsConfiguration,
      ],
    }),
  ],
})
export class AppModule {}
