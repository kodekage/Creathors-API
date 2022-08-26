import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { SharedModule } from 'src/modules/shared.module';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [SharedModule, PassportModule, JwtModule.register({})],
  providers: [AuthService, ConfigService],
  controllers: [AuthController],
})
export class AuthModule {}
