import { Injectable } from '@nestjs/common';
import { PaymentProviders } from 'src/enums/paymentProviders';
import { IWebhookHandler } from 'src/interfaces/iWebhookHandler';
import { FlutterwaveWebhookHandlerRepository } from 'src/lib/repositories/paymentProviders/flutterwave/flutterwaveWebhookHandler.repository';

let handlers: Map<PaymentProviders, IWebhookHandler>;

@Injectable()
export class WebhookHandlerFactory {
  constructor(flutterwaveWebhookHandler: FlutterwaveWebhookHandlerRepository) {
    if (!handlers) {
      handlers = new Map<PaymentProviders, IWebhookHandler>();

      handlers.set(PaymentProviders.FLUTTERWAVE, flutterwaveWebhookHandler);
    }
  }

  /**
   * Returns all providers in a map
   */
  public all(): Map<PaymentProviders, IWebhookHandler> {
    return handlers;
  }

  /**
   * Returns a single provider
   */
  public findOne(handlerName: PaymentProviders): IWebhookHandler {
    const handler = handlers.get(handlerName);

    if (!handler) {
      throw new ReferenceError(
        `${handlerName} webhook handler not found in factory`,
      );
    }

    return handler;
  }
}
