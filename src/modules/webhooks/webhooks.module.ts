import { Module } from '@nestjs/common';
import { WebhookHandlerFactory } from 'src/factories/webhookHandler';
import { FlutterwaveWebhookHandlerRepository } from 'src/lib/repositories/paymentProviders/flutterwave/flutterwaveWebhookHandler.repository';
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
  ],
})
export class WebhooksModule {}
