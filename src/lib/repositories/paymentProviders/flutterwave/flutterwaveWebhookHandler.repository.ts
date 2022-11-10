import { BadGatewayException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PinoLogger } from 'nestjs-pino';
import { IFlutterwaveWithdrawalWebhookPayload } from 'src/interfaces/iFlutterwave';
import { IPaymentProviderConfiguration } from 'src/interfaces/iPaymentProvider';
import {
  IPaymentProviderVerifiedTransferPayload,
  IVerifiedTransactionPayload,
  IWebhookHandler,
} from 'src/interfaces/iWebhookHandler';
import { IRouteHandlerParams } from 'src/modules/webhooks/webhooks.service';
import { PrismaRepository } from '../../prisma/prisma.repository';
import { FlutterwaveRepository } from './flutterwave.repository';

@Injectable()
export class FlutterwaveWebhookHandlerRepository implements IWebhookHandler {
  private readonly logContext: (functionName: string) => string;

  constructor(
    private readonly configService: ConfigService,
    private flutterwaveRepository: FlutterwaveRepository,
    private prismaRepository: PrismaRepository,
    private logger: PinoLogger,
  ) {
    this.logContext = (functionName: string): string => {
      return `flutterwave-webhook-repository.${functionName}`;
    };
  }

  public verifyWebhookSignature(data: IRouteHandlerParams) {
    const { req, res, body } = data;

    if (body.event === 'subscription.cancelled') {
      res.status(200).end();
      return data;
    }

    this.logger.debug(
      { method: this.logContext('verifyWebhookSignature'), body },
      'Verfiying webhook signature',
    );

    const secretHash =
      this.configService.get<IPaymentProviderConfiguration>(
        'flutterwaveConfig',
      ).webhookSecretHash;
    const requestHeaderHash = req.headers['verif-hash'];

    if (secretHash !== requestHeaderHash) {
      // ping flutterwave
      res.status(401).end();
      this.logger.error(
        {
          method: this.logContext('verifyWebhookSignature'),
          params: { secretHash, requestHeaderHash },
        },
        'Flutterwave webhook signature could not be verified',
      );
      throw new BadGatewayException();
    }

    this.logger.debug(
      {
        method: this.logContext('verifyWebhookSignature'),
        params: { secretHash, requestHeaderHash },
      },
      'Webhook signature verified',
    );
    res.status(200).end();
    return data;
  }

  public async verifyTransaction(
    reqBody: any,
  ): Promise<IVerifiedTransactionPayload> {
    const transactionReference: string = reqBody.txRef || reqBody.data.tx_ref;

    this.logger.debug(
      { method: this.logContext('verifyTransaction') },
      'Verfiying webhook transaction',
    );

    const response = await this.flutterwaveRepository.verifyTransaction(
      transactionReference,
    );

    return {
      ...response,
      eventType: reqBody.event,
      paymentPlan: reqBody.paymentPlan,
    };
  }

  public cancelSubscription(
    data: IRouteHandlerParams,
  ): IRouteHandlerParams & { planId?: string } {
    const { body } = data;

    if (body.event !== 'subscription.cancelled') {
      return data;
    }

    this.logger.debug(
      {
        method: this.logContext('cancelSubscription'),
      },
      'Cancelling payment plan',
    );

    // planId will always only have a value if an cancel susbscription event is sent
    return { ...data, planId: String(body.data.plan.id) };
  }

  public async verifyTransfer(
    reqBody: IFlutterwaveWithdrawalWebhookPayload,
  ): Promise<IPaymentProviderVerifiedTransferPayload> {
    const transferId: number = reqBody?.transfer?.id || reqBody?.data?.id;

    this.logger.debug(
      { method: this.logContext('verifyTransfer'), reqBody, transferId },
      'Verifying Transfer',
    );

    const response = await this.flutterwaveRepository.verifyTransfer(
      transferId,
    );

    return response;
  }
}
