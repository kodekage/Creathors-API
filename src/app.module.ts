import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MailgunConfiguration } from './configs/mailer';
import { RedisConfiguration } from './configs/redis';
import { AuthModule } from './modules/auth/auth.module';

@Module({
  imports: [
    AuthModule,
    ConfigModule.forRoot({
      isGlobal: true,
      load: [RedisConfiguration, MailgunConfiguration],
    }),
  ],
})
export class AppModule {}
