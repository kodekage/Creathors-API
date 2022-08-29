import { HttpModule } from '@nestjs/axios';
import { CacheModule, Module } from '@nestjs/common';

import * as redisStore from 'cache-manager-redis-store';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { FlutterwaveService } from './flutterwave.service';
import { RedisConfig } from 'src/types/redis';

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
