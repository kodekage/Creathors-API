import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtSecretConfiguration } from './configs/jwt';
import { MailgunConfiguration } from './configs/mailer';
import { RedisConfiguration } from './configs/redis';
import { ServiceUrlsConfiguration } from './configs/serviceUrls';
import { AuthModule } from './modules/auth/auth.module';
import { AccessTokenAuthGuard } from './modules/auth/guards/accessToken.guard';
import { RefreshTokenAuthGuard } from './modules/auth/guards/refreshToken.guard';
import { AccessTokenStrategy } from './modules/auth/strategies/accessTokenJwt.strategy';
import { RefreshTokenStrategy } from './modules/auth/strategies/refreshTokenJwt.strategy';
import { UsersModule } from './modules/users/users.module';

@Module({
  imports: [
    AuthModule,
    UsersModule,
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
  providers: [
    RefreshTokenStrategy,
    AccessTokenStrategy,
    RefreshTokenAuthGuard,
    AccessTokenAuthGuard,
  ],
})
export class AppModule {}
