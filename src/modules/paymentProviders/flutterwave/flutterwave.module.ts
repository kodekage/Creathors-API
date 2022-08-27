import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { FlutterwaveService } from './flutterwave.service';

@Module({
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        timeout: 5000,
        headers: {
          Authorization: `Bearer ${
            configService.get('flutterwaveConfig').secretKey
          }`,
        },
        baseURL: configService.get('flutterwaveConfig').url,
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [FlutterwaveService],
  exports: [FlutterwaveService],
})
export class FlutterwaveModule {}
