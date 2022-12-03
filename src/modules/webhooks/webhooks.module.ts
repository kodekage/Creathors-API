import { Module } from '@nestjs/common';
import { WebhookHandlerFactory } from 'src/factories/webhookHandler';
import { FlutterwaveWebhookHandlerRepository } from 'src/lib/repositories/paymentProviders/flutterwave/flutterwaveWebhookHandler.repository';
import { PaystackWebhookHandlerRepository } from 'src/lib/repositories/paymentProviders/paystack/paystackWebhookHandler.repository';
// import { RemittanceQueueRepository } from 'src/lib/repositories/queue/queue.repository';
import { RemittanceConsumer } from '../remittance/remittance.queue';
import { SharedModule } from '../shared.module';
import { WebhooksController } from './webhooks.controller';
import { WebhooksService } from './webhooks.service';

@Module({
  imports: [SharedModule],
  controllers: [WebhooksController],
  providers: [
    WebhooksService,
    WebhookHandlerFactory,
    FlutterwaveWebhookHandlerRepository,
    PaystackWebhookHandlerRepository,
    RemittanceConsumer,
  ],
})
export class WebhooksModule {}
