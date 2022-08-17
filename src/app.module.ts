import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtSecretConfiguration } from './configs/jwt';
import { MailgunConfiguration } from './configs/mailer';
import { RedisConfiguration } from './configs/redis';
import { ServiceUrlsConfiguration } from './configs/serviceUrls';
import { AuthModule } from './modules/auth/auth.module';
import { RefreshTokenAuthGuard } from './modules/auth/guards/refreshToken.guard';
import { RefreshTokenStrategy } from './modules/auth/strategies/refreshTokenJwt.strategy';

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
  providers: [RefreshTokenStrategy, RefreshTokenAuthGuard],
})
export class AppModule {}
