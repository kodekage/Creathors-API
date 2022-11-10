import { BadGatewayException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PinoLogger } from 'nestjs-pino';
import { IPaymentProviderConfiguration } from 'src/interfaces/iPaymentProvider';
import {
  IPaymentProviderVerifiedTransferPayload,
  IVerifiedTransactionPayload,
  IWebhookHandler,
} from 'src/interfaces/iWebhookHandler';
import { IRouteHandlerParams } from 'src/modules/webhooks/webhooks.service';
import { PrismaRepository } from '../../prisma/prisma.repository';
import { PaystackRepository } from './paystack.repository';
import * as crypto from 'crypto';

@Injectable()
export class PaystackWebhookHandlerRepository implements IWebhookHandler {
  private readonly logContext: (functionName: string) => string;

  constructor(
    private readonly configService: ConfigService,
    private paystackRepository: PaystackRepository,
    private prismaRepository: PrismaRepository,
    private logger: PinoLogger,
  ) {
    this.logContext = (functionName: string): string => {
      return `paystack-webhook-repository.${functionName}`;
    };
  }

  public verifyWebhookSignature(
    data: IRouteHandlerParams,
  ): IRouteHandlerParams {
    const { req, res, body } = data;

    this.logger.debug(
      { method: this.logContext('verifyWebhookSignature'), body },
      'Verfiying webhook signature',
    );

    const secretKey =
      this.configService.get<IPaymentProviderConfiguration>(
        'paystackConfig',
      ).secretKey;

    const payloadHash = crypto
      .createHmac('sha512', secretKey)
      .update(JSON.stringify(body))
      .digest('hex');

    const requestHeaderHash = req.headers['x-paystack-signature'];

    if (payloadHash !== requestHeaderHash) {
      // ping flutterwave
      res.status(401).end();
      this.logger.error(
        {
          method: this.logContext('verifyWebhookSignature'),
          params: { payloadHash, requestHeaderHash },
        },
        'Paystack webhook signature could not be verified',
      );
      throw new BadGatewayException();
    }

    this.logger.debug(
      {
        method: this.logContext('verifyWebhookSignature'),
        params: { payloadHash, requestHeaderHash },
      },
      'Webhook signature verified',
    );
    res.status(200).end();
    return data;
  }

  cancelSubscription(
    data: IRouteHandlerParams,
  ): IRouteHandlerParams & { planId?: string } {
    // const { body } = data;

    // if (body.event !== 'subscription.cancelled') {
    //   return data;
    // }

    // this.logger.debug(
    //   {
    //     method: this.logContext('cancelSubscription'),
    //   },
    //   'Cancelling payment plan',
    // );

    // planId will always only have a value if an cancel susbscription event is sent
    return { ...data };
  }

  public async verifyTransaction(
    reqBody: any,
  ): Promise<IVerifiedTransactionPayload> {
    const transactionReference: string = reqBody.data.reference;

    this.logger.debug(
      { method: this.logContext('verifyTransaction') },
      'Verfiying webhook transaction',
    );

    const response = await this.paystackRepository.verifyTransaction(
      transactionReference,
    );

    return {
      ...response,
      eventType: reqBody.event,
      paymentPlan: reqBody.paymentPlan,
    };
  }

  public async verifyTransfer(
    reqBody: any,
  ): Promise<IPaymentProviderVerifiedTransferPayload> {
    const transferReference: number = reqBody?.data?.reference;

    this.logger.debug(
      { method: this.logContext('verifyTransfer'), reqBody, transferReference },
      'Verifying Transfer',
    );

    const response = await this.paystackRepository.verifyTransfer(
      transferReference,
    );

    return response;
  }
}
