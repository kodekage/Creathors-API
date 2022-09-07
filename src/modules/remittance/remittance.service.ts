import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma, TipTransactionStatus } from '@prisma/client';
import { PinoLogger } from 'nestjs-pino';
import {
  CreateTipRemittanceLinkDto,
  InitiatePaymentDTO,
} from 'src/dtos/remittance.dto';
import { TipsInterval } from 'src/enums/app';
import { IFlutterwavePaymentPlan } from 'src/interfaces/iFlutterwave';
import { IRemittanceService } from 'src/interfaces/iRemittanceService';
import { IServiceUrlsConfiguration } from 'src/interfaces/iServiceUrlsConfiguration';
import { FlutterwaveRepository } from 'src/lib/repositories/paymentProviders/flutterwave/flutterwave.repository';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { CreatePaymentLinkResponse } from 'src/lib/responses/paymentProviders.response';
import { Helpers } from 'src/lib/services/helpers';

@Injectable()
export class RemittanceService implements IRemittanceService {
  private readonly logContext: (functionName: string) => string;

  constructor(
    private prismaRepository: PrismaRepository,
    private logger: PinoLogger,
    private paymentProvider: FlutterwaveRepository,
    private configService: ConfigService,
    private helper: Helpers,
  ) {
    this.logContext = (functionName: string): string => {
      return `remittance-service.${functionName}`;
    };
  }

  public async generateTipPaymentLink(
    payload: CreateTipRemittanceLinkDto,
  ): Promise<CreatePaymentLinkResponse> {
    const currency = await this.prismaRepository.currency.findFirst({
      where: { id: payload.currencyId },
    });

    const tipServiceUrl =
      this.configService.get<IServiceUrlsConfiguration>(
        'serviceUrlConfig',
      ).tipServiceUrl;

    const tipLink = `${tipServiceUrl}/${payload.creathor.username}/${payload.linkDetails.tipLinkSlug}`;

    const paymentLinkPayload: InitiatePaymentDTO = {
      transactionReference: this.helper.generateTransactionReference(),
      amount: payload.amount,
      creathor: { username: payload.creathor.username },
      customer: {
        name: payload.customer.name,
        email: payload.customer.email,
      },
      currency: currency.code,
      redirectUrl: tipLink,
    };
    let result: CreatePaymentLinkResponse;

    const customer = await this.prismaRepository.customer.upsert({
      where: { email: payload.customer.email },
      update: {},
      create: {
        email: payload.customer.email,
        name: payload.customer.name,
        phoneNumber: payload.customer.phone,
        totalVolume: new Prisma.Decimal(0),
        totalTransactions: 0,
      },
      select: { id: true },
    });

    const transaction = {
      amount: new Prisma.Decimal(payload.amount),
      status: TipTransactionStatus.INITIATED,
      tipLinkId: payload.linkDetails.tipLinkId,
      currencyId: payload.currencyId,
      customerId: customer.id,
      reference: paymentLinkPayload.transactionReference,
    };

    if (payload.interval === TipsInterval.ONE_TIME) {
      result = await this.paymentProvider.createTipPaymentLink(
        paymentLinkPayload,
        payload.linkDetails.tipLinkId,
      );
    }

    if (payload.interval !== TipsInterval.ONE_TIME) {
      const planDetails: IFlutterwavePaymentPlan = {
        name: `Tipping Plan - Tip ${payload.creathor.username}`,
        amount: payload.amount,
        interval: payload.interval,
        currency: currency.code,
      };
      // Creates payment reocurring plan
      const paymentPlan = await this.paymentProvider.createPaymentPlan(
        planDetails,
      );

      paymentLinkPayload.planId = paymentPlan.planId;

      result = await this.paymentProvider.createReocurringTipPaymentLink(
        paymentLinkPayload,
        payload.linkDetails.tipLinkId,
      );
    }

    await this.prismaRepository.tipTransaction.create({ data: transaction });

    return result;
  }
}
