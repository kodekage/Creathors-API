import { registerAs } from '@nestjs/config';
import { IFlutterwaveConfiguration } from 'src/interfaces/iFlutterwave';

export const FlutterwaveConfiguration = registerAs(
  'flutterwaveConfig',
  (): IFlutterwaveConfiguration => ({
    url: 'https://api.flutterwave.com/v3',
    secretKey: process.env.FLUTTERWAVE_SECRET_KEY,
    webhookSecretHash: process.env.FLUTTERWAVE_WEBHOOK_SECRET_HASH,
  }),
);
