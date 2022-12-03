import { Injectable } from '@nestjs/common';
import { PaymentProviders } from 'src/enums/paymentProviders';
import { IPaymentProvider } from 'src/interfaces/iPaymentProvider';
import { FlutterwaveRepository } from 'src/lib/repositories/paymentProviders/flutterwave/flutterwave.repository';
import { PaystackRepository } from 'src/lib/repositories/paymentProviders/paystack/paystack.repository';

let handlers: Map<PaymentProviders, IPaymentProvider>;

@Injectable()
export class PaymentHandlerFactory {
  constructor(
    flutterwave: FlutterwaveRepository,
    paystack: PaystackRepository,
  ) {
    if (!handlers) {
      handlers = new Map<PaymentProviders, IPaymentProvider>();

      handlers.set(PaymentProviders.FLUTTERWAVE, flutterwave);
      handlers.set(PaymentProviders.PAYSTACK, paystack);
    }
  }

  /**
   * Returns all providers in a map
   */
  public all(): Map<PaymentProviders, IPaymentProvider> {
    return handlers;
  }

  /**
   * Returns a single provider
   */
  public findOne(handlerName: PaymentProviders): IPaymentProvider {
    const handler = handlers.get(handlerName);

    if (!handler) {
      throw new ReferenceError(
        `${handlerName} payment provider handler not found in factory`,
      );
    }

    return handler;
  }
}
