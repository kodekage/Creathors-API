import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma, TipTransactionStatus, WithdrawalStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import {
  CreateTipRemittanceLinkDto,
  InitiatePaymentDTO,
  InitiateWithdrawalDto,
} from 'src/dtos/remittance.dto';
import { TipsInterval } from 'src/enums/app';
import { PaymentProviders } from 'src/enums/paymentProviders';
import { PaymentHandlerFactory } from 'src/factories/paymentHandler';
import { IFlutterwavePaymentPlan } from 'src/interfaces/iFlutterwave';
import {
  IInitiateTransfer,
  IPaymentProvider,
} from 'src/interfaces/iPaymentProvider';
import { IRemittanceService } from 'src/interfaces/iRemittanceService';
import { IServiceUrlsConfiguration } from 'src/interfaces/iServiceUrlsConfiguration';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import {
  CreatePaymentLinkResponse,
  InitiateWithdrawalResponse,
} from 'src/lib/responses/paymentProviders.response';
import { Helpers } from 'src/lib/services/helpers';

@Injectable()
export class RemittanceService implements IRemittanceService {
  private readonly paymentProvider: IPaymentProvider;

  constructor(
    private prismaRepository: PrismaRepository,
    private paymentHandler: PaymentHandlerFactory,
    private configService: ConfigService,
    private helper: Helpers,
  ) {
    this.paymentProvider = this.paymentHandler.findOne(
      process.env.PAYMENT_HANDLER as PaymentProviders,
    );
  }

  public async generateTipPaymentLink(
    payload: CreateTipRemittanceLinkDto,
  ): Promise<CreatePaymentLinkResponse> {
    const tipLink = await this.prismaRepository.tipLink.findFirst({
      where: { id: payload.linkDetails.tipLinkId },
      include: { user: true, currency: true },
    });

    const tipServiceUrl =
      this.configService.get<IServiceUrlsConfiguration>(
        'serviceUrlConfig',
      ).tipServiceUrl;

    const tipLinkURL = `${tipServiceUrl}/${payload.creathor.username}/${payload.linkDetails.tipLinkSlug}`;

    const paymentLinkPayload: InitiatePaymentDTO = {
      transactionReference: this.helper.generateTransactionReference(),
      amount: payload.amount,
      creathor: { username: payload.creathor.username },
      customer: {
        name: payload.customer.name,
        email: payload.customer.email,
      },
      currency: tipLink.currency.code,
      redirectUrl: tipLinkURL,
    };
    let result: CreatePaymentLinkResponse;

    const customer = await this.prismaRepository.customer.upsert({
      where: { email: payload.customer.email },
      update: {},
      create: {
        email: payload.customer.email,
        name: payload.customer.name,
        phoneNumber: payload.customer.phone,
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
      userId: tipLink.user.id,
      message: payload?.message,
    };

    if (payload.interval === TipsInterval.ONE_TIME) {
      result = await this.paymentProvider.createTipPaymentLink(
        paymentLinkPayload,
        payload.linkDetails.tipLinkId,
      );

      await this.prismaRepository.tipTransaction.create({
        data: { ...transaction, paymentLink: result.link },
      });
    }

    if (payload.interval !== TipsInterval.ONE_TIME) {
      const planDetails: IFlutterwavePaymentPlan = {
        name: `Tipping Plan - Tip ${payload.creathor.username}`,
        amount: payload.amount,
        interval: payload.interval,
        currency: tipLink.currency.code,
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

      const reocurringTransaction = {
        ...transaction,
        paymentPlan: String(paymentPlan.planId),
        paymentLink: result.link,
      };

      await this.prismaRepository.tipTransaction.create({
        data: reocurringTransaction,
      });
    }

    return result;
  }

  public async initiateUserWithdrawal(
    data: InitiateWithdrawalDto,
    userId: string,
  ): Promise<InitiateWithdrawalResponse> {
    const userWallet = await this.prismaRepository.userWallet.findFirst({
      where: { id: data.walletId, userId },
      include: { currency: true, user: true },
    });
    const withdrawalAccount =
      await this.prismaRepository.withdrawalAccount.findFirst({
        where: { id: data.withdrawalAccountId, userId },
      });
    const wallet = await this.prismaRepository.userWallet.findFirst({
      where: { id: data.walletId },
    });

    const confirmPassword = await bcrypt.compare(
      data.password,
      userWallet.user.password,
    );

    if (!confirmPassword) {
      throw new BadRequestException('Unauthorized withdrawal');
    }

    // service charge is NGN 50 flate rate
    const serviceCharge = 50;
    const totalDebit = this.helper.toCent(data.amount + serviceCharge);
    const userBalance = this.helper.toCent(wallet.balance.toNumber());

    if (totalDebit > userBalance) {
      throw new BadRequestException('Insufficient balance');
    }

    const payload: IInitiateTransfer = {
      amount: data.amount,
      reference: this.helper.generateTransferReference(),
      currencyCode: userWallet.currency.code,
      accountNumber: withdrawalAccount.accountNumber,
      accountBankCode: withdrawalAccount.bankCode,
      narration: `Creathor Payout to ${userWallet.user.userName}`,
      user: {
        username: userWallet.user.userName,
        walletId: userWallet.id,
        fullname: `${userWallet.user.firstName} ${userWallet.user.lastName}`,
      },
    };

    const result = await this.paymentProvider.initiateTransfer(payload);

    const transaction = {
      amount: new Prisma.Decimal(payload.amount),
      status: WithdrawalStatus.PROCESSING,
      reference: result.reference,
      userId: userWallet.user.id,
      userWalletId: data.walletId,
      withdrawalAccountId: data.withdrawalAccountId,
      transactionId: result.id,
    };

    await this.prismaRepository.withdrawalTransaction.create({
      data: transaction,
    });

    return result;
  }
}
