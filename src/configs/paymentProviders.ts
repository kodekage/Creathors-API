import { registerAs } from '@nestjs/config';
import { IPaymentProviderConfiguration } from 'src/interfaces/iPaymentProvider';

export const FlutterwaveConfiguration = registerAs(
  'flutterwaveConfig',
  (): IPaymentProviderConfiguration => ({
    url: 'https://api.flutterwave.com/v3',
    secretKey: process.env.FLUTTERWAVE_SECRET_KEY,
    webhookSecretHash: process.env.FLUTTERWAVE_WEBHOOK_SECRET_HASH,
  }),
);

export const PaystackConfiguration = registerAs(
  'paystackConfig',
  (): IPaymentProviderConfiguration => ({
    url: 'https://api.paystack.co',
    secretKey: process.env.PAYSTACK_SECRET_KEY,
    webhookSecretHash: process.env.PAYSTACK_WEBHOOK_SECRET_HASH,
  }),
);
