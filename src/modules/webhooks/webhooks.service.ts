import { Injectable } from '@nestjs/common';
import {
  OrderStatus,
  Prisma,
  TipTransactionStatus,
  WithdrawalStatus,
} from '@prisma/client';
import { PinoLogger } from 'nestjs-pino';
import { TransactionTypes } from 'src/enums/app';
import { EventTypes, PaymentProviders } from 'src/enums/paymentProviders';
import { WebhookHandlerFactory } from 'src/factories/webhookHandler';
import {
  IPaymentProviderVerifiedTransferPayload,
  IRouteHandlerParams,
  IVerifiedTransactionPayload,
} from 'src/interfaces/iWebhookHandler';
import { MixpanelRepository } from 'src/lib/repositories/metrics/mixpanel.repository';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { RemittanceQueueRepository } from 'src/lib/repositories/queue/queue.repository';
import { Helpers } from 'src/lib/services/helpers';
import { NotificationService } from 'src/lib/services/notification.service';

@Injectable()
export class WebhooksService {
  private readonly logContext: (functionName: string) => string;

  constructor(
    private webhookHandlerFactory: WebhookHandlerFactory,
    private prismaRepository: PrismaRepository,
    private readonly helpers: Helpers,
    private notificationService: NotificationService,
    private logger: PinoLogger,
    private remittanceQueueRepository: RemittanceQueueRepository,
    private platformMetrics: MixpanelRepository,
  ) {
    this.logContext = (functionName: string): string => {
      return `webhook-service.${functionName}`;
    };
  }

  public async routeRequest(params: IRouteHandlerParams) {
    const { queries } = params;

    // Select handler for processing the webhook request
    const handler = this.webhookHandlerFactory.findOne(
      queries.provider as PaymentProviders,
    );

    Promise.resolve()
      .then(() => handler.verifyWebhookSignature(params))
      .then(async (res) => {
        const isEventBlackListed = this.checkEventBlackList(res.body.event);

        if (isEventBlackListed) {
          this.logger.debug(
            {
              method: this.logContext('routeRequest'),
              event: 'res.body.event',
            },
            'Event cannot be process because it is blacklisted',
          );

          return null;
        }

        const result = handler.cancelSubscription(res);

        // planId will always only have a value if an cancel susbscription event is sent
        if (result.planId) {
          return this.cancelReocurringTipPlan(result.planId);
        }

        // Handle transfer webhook payloads
        if (
          res.body['event.type'] === EventTypes.TRANSFER ||
          (res.body['event'] as string).includes('transfer')
        ) {
          this.logger.debug(
            {
              method: this.logContext('routeRequest'),
            },
            'TRANSFER EVENT INTERCEPTED',
          );

          return handler
            .verifyTransfer(res.body)
            .then((res) => this.transferResolver(res));
        }

        return handler
          .verifyTransaction(res.body)
          .then((res) => this.transactionResolverRouter(res));
      })
      .catch((error) => {
        this.logger.error(
          {
            method: this.logContext('routeRequest'),
            error,
          },
          'There was an error processing this webhook payload',
        );
      });
  }

  private transactionResolverRouter(
    verifiedTransaction: IVerifiedTransactionPayload,
  ) {
    this.logger.debug(
      {
        method: this.logContext('transactionResolverRouter'),
        verifiedTransaction,
      },
      'Received Verified Transaction',
    );

    const transactionType = verifiedTransaction.meta.transaction_type;

    // TODO: Add transaction resolver for stores and affilates
    switch (transactionType) {
      case TransactionTypes.TIPS:
        return this.tipsTransactionResolver(verifiedTransaction);
      case TransactionTypes.STORE:
        return this.storesTransactionResolver(verifiedTransaction);
      default:
        return;
    }
  }

  private async tipsTransactionResolver(
    transaction: IVerifiedTransactionPayload,
  ) {
    this.logger.debug(
      {
        method: this.logContext('tipsTransactionResolver'),
        transaction,
      },
      'Resolving Tips Transaction',
    );

    const storedTransactions =
      await this.prismaRepository.tipTransaction.findMany({
        where: {
          reference: transaction.reference,
        },
      });

    // checks if transaction is already successful
    const isTransactionSuccessful = storedTransactions.find(
      (transaction) => transaction.status === TipTransactionStatus.SUCCESSFUL,
    );

    // checks if transaction is already cancelled
    const isTransactionCancelled = storedTransactions.find(
      (transaction) => transaction.status === TipTransactionStatus.CANCELLED,
    );

    // checks if transaction is already initiated
    const initiatedTransaction = storedTransactions.find(
      (transaction) => transaction.status === TipTransactionStatus.INITIATED,
    );

    const userWallet = await this.prismaRepository.userWallet.findFirst({
      where: {
        walletType: { name: 'TipWallet' },
        currency: { code: transaction.currencyCode },
        user: { userName: transaction.meta.creathor_username },
      },
      include: { user: true },
    });

    const tipLink = await this.prismaRepository.tipLink.findFirst({
      where: { id: transaction.meta.tip_link_id },
      include: { user: true, currency: true },
    });

    const customer = await this.prismaRepository.customer.findFirst({
      where: { email: transaction.customer.email },
    });

    // Adds to user balance
    const creditUser = this.helpers.creditUser(
      userWallet.pendingBalance.toNumber(),
      transaction.amount,
      0,
    );
    // Tiplink income
    const tipLinkIncome =
      (this.helpers.toCent(tipLink.income.toNumber()) +
        this.helpers.toCent(transaction.amount)) /
      100;

    // Checks if transaction is reocurring with a paymentPlan
    if (
      (transaction.status === 'successful' ||
        transaction.status === 'success') &&
      !isTransactionSuccessful &&
      !!transaction.paymentPlan
    ) {
      this.logger.debug(
        {
          method: this.logContext('tipsTransactionResolver'),
        },
        'Resolving tip transaction with plan id',
      );

      const [
        updatedTipTransaction,
        updatedUserWallet,
        updatedLinkIncome,
        customerUpdate,
      ] = await this.prismaRepository.$transaction([
        this.prismaRepository.tipTransaction.create({
          data: {
            status: TipTransactionStatus.SUCCESSFUL,
            transactionId: transaction.transactionId,
            paymentPlan: transaction.paymentPlan,
            amount: new Prisma.Decimal(transaction.amount),
            currencyId: tipLink.currency.id,
            customerId: customer.id,
            tipLinkId: transaction.meta.tip_link_id,
            reference: transaction.reference,
            userId: tipLink.user.id,
            message: initiatedTransaction.message,
          },
        }),
        this.prismaRepository.userWallet.update({
          where: { id: userWallet.id },
          data: { pendingBalance: new Prisma.Decimal(creditUser) },
        }),
        this.prismaRepository.tipLink.update({
          where: { id: transaction.meta.tip_link_id },
          data: {
            income: new Prisma.Decimal(tipLinkIncome),
            totalTips: tipLink.totalTips + 1,
          },
        }),
        this.prismaRepository.customer.update({
          where: { email: transaction.customer.email },
          data: {
            totalTransactions: customer.totalTransactions + 1,
            totalVolume: new Prisma.Decimal(
              customer.totalVolume.toNumber() + transaction.amount,
            ),
          },
        }),
      ]);

      if (
        updatedTipTransaction &&
        updatedUserWallet &&
        customerUpdate &&
        updatedLinkIncome
      ) {
        // track tip
        this.platformMetrics.trackSuccessfulUserTips(
          userWallet.user.id,
          transaction,
        );
        // Email users about tip
        await this.notificationService.sendUserSuccessfulTipNotification(
          userWallet.user.email,
          userWallet.user.firstName,
          {
            amount: transaction.amount,
            currencyCode: transaction.currencyCode,
            customerName: transaction.customer.name,
          },
        );

        // Email customers about tip
        await this.notificationService.sendCustomersSuccessfulTipNotification(
          transaction.customer.email,
          transaction.customer.name,
          {
            amount: transaction.amount,
            currencyCode: transaction.currencyCode,
            userName: userWallet.user.userName,
          },
        );

        // Push to Remittance Queue
        await this.remittanceQueueRepository.addTipToQueue({
          userId: userWallet.userId,
          walletId: userWallet.id,
          amount: transaction.amount,
        });
      }
    }

    if (
      (transaction.status === 'successful' ||
        transaction.status === 'success') &&
      !isTransactionSuccessful &&
      !transaction.paymentPlan
    ) {
      this.logger.debug(
        {
          method: this.logContext('tipsTransactionResolver'),
        },
        'Resolving tip transaction without plan id',
      );

      try {
        const [
          updatedTipTransaction,
          updatedUserWallet,
          updatedLinkIncome,
          customerUpdate,
        ] = await this.prismaRepository.$transaction([
          this.prismaRepository.tipTransaction.create({
            data: {
              status: TipTransactionStatus.SUCCESSFUL,
              transactionId: transaction.transactionId,
              amount: new Prisma.Decimal(transaction.amount),
              currencyId: tipLink.currency.id,
              customerId: customer.id,
              tipLinkId: transaction.meta.tip_link_id,
              reference: transaction.reference,
              userId: tipLink.user.id,
              message: initiatedTransaction.message,
            },
          }),
          this.prismaRepository.userWallet.update({
            where: { id: userWallet.id },
            data: { pendingBalance: new Prisma.Decimal(creditUser) },
          }),
          this.prismaRepository.tipLink.update({
            where: { id: transaction.meta.tip_link_id },
            data: {
              income: new Prisma.Decimal(tipLinkIncome),
              totalTips: tipLink.totalTips + 1,
            },
          }),
          this.prismaRepository.customer.update({
            where: { email: transaction.customer.email },
            data: {
              totalTransactions: customer.totalTransactions + 1,
              totalVolume: new Prisma.Decimal(
                customer.totalVolume.toNumber() + transaction.amount,
              ),
            },
          }),
        ]);

        if (
          updatedTipTransaction &&
          updatedUserWallet &&
          customerUpdate &&
          updatedLinkIncome
        ) {
          // track tip
          this.platformMetrics.trackSuccessfulUserTips(
            userWallet.user.id,
            transaction,
          );

          // Email users about tip
          await this.notificationService.sendUserSuccessfulTipNotification(
            userWallet.user.email,
            userWallet.user.firstName,
            {
              amount: transaction.amount,
              currencyCode: transaction.currencyCode,
              customerName: transaction.customer.name,
            },
          );

          // Email customers about tip
          await this.notificationService.sendCustomersSuccessfulTipNotification(
            transaction.customer.email,
            transaction.customer.name,
            {
              amount: transaction.amount,
              currencyCode: transaction.currencyCode,
              userName: userWallet.user.userName,
            },
          );

          // Push to Remittance Queue
          await this.remittanceQueueRepository.addTipToQueue({
            userId: userWallet.userId,
            walletId: userWallet.id,
            amount: transaction.amount,
          });
        }
      } catch (error) {
        this.logger.error(
          {
            method: this.logContext('tipsTransactionResolver'),
            error,
          },
          'TRANSACTION ERROR',
        );
      }
    }

    if (transaction.status === 'failed' || transaction.status === 'cancelled') {
      if (!isTransactionCancelled && !isTransactionSuccessful) {
        await this.prismaRepository.tipTransaction.create({
          data: {
            status: TipTransactionStatus.CANCELLED,
            transactionId: transaction.transactionId,
            amount: new Prisma.Decimal(transaction.amount),
            currencyId: tipLink.currency.id,
            customerId: customer.id,
            tipLinkId: transaction.meta.tip_link_id,
            reference: transaction.reference,
            userId: tipLink.userId,
          },
        });

        // track tip
        this.platformMetrics.trackUnsuccessfulUserTips(
          userWallet.user.id,
          transaction,
        );
      }
    }
  }

  /**
   * Some providers (e.g paystack) tend to send events we don't need to handle.
   * This method black lists all these events and prevent our system from
   * processing such pevents
   *
   * @param event
   * @returns
   */
  private checkEventBlackList(event: string): boolean {
    const blackList = ['subscription.disable', 'subscription.create'];

    return blackList.includes(event);
  }

  private async cancelReocurringTipPlan(planId: string) {
    const transaction = await this.prismaRepository.tipTransaction.findFirst({
      where: { paymentPlan: planId, status: TipTransactionStatus.INITIATED },
    });

    if (transaction) {
      await this.prismaRepository.tipTransaction.update({
        where: { id: transaction.id },
        data: { status: TipTransactionStatus.CANCELLED },
      });

      this.logger.debug(
        {
          method: this.logContext('cancelReocurringTipPlan'),
        },
        'Payment plan cancelled',
      );
    }

    this.logger.warn(
      {
        method: this.logContext('cancelReocurringTipPlan'),
        planId,
      },
      'An Initiated payment plan not found or plan has already been cancelled',
    );
  }

  private async transferResolver(
    verifiedTransfer: IPaymentProviderVerifiedTransferPayload,
  ) {
    this.logger.debug(
      {
        method: this.logContext('transferResolver'),
        verifiedTransfer,
      },
      'Resolving transfer',
    );

    // checks if transaction is already successful
    const isTransactionSuccessful =
      await this.prismaRepository.withdrawalTransaction.findFirst({
        where: {
          status: WithdrawalStatus.SUCCESSFUL,
          reference: verifiedTransfer.reference,
        },
      });
    const userWallet = await this.prismaRepository.userWallet.findFirstOrThrow({
      where: {
        id: verifiedTransfer.meta.user_wallet_id,
        user: { userName: verifiedTransfer.meta.creathor_username },
      },
      include: { user: true, walletType: true },
    });

    // service charge is NGN 50 flate rate
    const serviceCharge = 50;
    // Removes from user balance
    const debitUser = this.helpers.debitUser(
      userWallet.balance.toNumber(),
      verifiedTransfer.amount,
      serviceCharge,
    );

    if (
      verifiedTransfer.status === 'SUCCESSFUL' ||
      (verifiedTransfer.status === 'success' && !isTransactionSuccessful)
    ) {
      this.logger.debug(
        {
          method: this.logContext('transferResolver'),
          serviceCharge,
          debitUser,
        },
        'Resolving SUCCESSFUL transfer',
      );
      const [updatedUserWallet, updatedWithdrawalTransaction] =
        await this.prismaRepository.$transaction([
          this.prismaRepository.userWallet.update({
            where: { id: verifiedTransfer.meta.user_wallet_id },
            data: { balance: new Prisma.Decimal(debitUser) },
          }),
          this.prismaRepository.withdrawalTransaction.update({
            where: { reference: verifiedTransfer.reference },
            data: {
              status: WithdrawalStatus.SUCCESSFUL,
              transactionId: verifiedTransfer.transactionId,
            },
          }),
        ]);

      if (updatedUserWallet && updatedWithdrawalTransaction) {
        this.logger.debug(
          {
            method: this.logContext('transferResolver'),
          },
          'Nofifying user about Succesful transfer',
        );

        // track withdrawal
        this.platformMetrics.trackSuccessfulUserWithdrawals(
          userWallet.user.id,
          verifiedTransfer,
        );

        await this.notificationService.sendUserSuccessfulTransferNotification(
          userWallet.user.email,
          userWallet.user.firstName,
          {
            amount: verifiedTransfer.amount,
            currencyCode: verifiedTransfer.currencyCode,
            wallet: userWallet.walletType.name,
          },
        );
      }

      return;
    }

    if (verifiedTransfer.status !== 'SUCCESSFUL') {
      this.logger.debug(
        {
          method: this.logContext('transferResolver'),
          status: verifiedTransfer.status,
        },
        'Resolving FAILED transfer',
      );

      // Cancels transfers not successful
      await this.prismaRepository.withdrawalTransaction.update({
        where: { reference: verifiedTransfer.reference },
        data: {
          status: WithdrawalStatus.FAILED,
        },
      });

      // track withdrawal
      this.platformMetrics.trackUnsuccessfulUserWithdrawals(
        userWallet.user.id,
        verifiedTransfer,
      );
    }
  }

  private async storesTransactionResolver(
    transaction: IVerifiedTransactionPayload,
  ) {
    const storedTransactions =
      await this.prismaRepository.storeTransactions.findMany({
        where: {
          reference: transaction.reference,
        },
      });

    // checks if transaction is already initiated
    const initiatedTransaction = storedTransactions.find(
      (transaction) => transaction.status === TipTransactionStatus.INITIATED,
    );

    const orderProducts = await this.prismaRepository.storeOrderItem.findMany({
      where: { storeOrderId: initiatedTransaction.storeOrderId },
      include: { storeProduct: true },
    });

    const productsUrls = await Promise.all(
      orderProducts.map(async (item) => {
        const productFiles = await this.prismaRepository.productFiles.findMany({
          where: { productId: item.storeProduct.id },
          include: { storeProduct: true },
        });

        return productFiles.map((file) => ({
          name: item.storeProduct.name,
          url: file?.url,
        }));
      }),
    );

    // checks if transaction is already successful
    const isTransactionSuccessful = storedTransactions.find(
      (transaction) => transaction.status === TipTransactionStatus.SUCCESSFUL,
    );

    // checks if transaction is already cancelled
    const isTransactionCancelled = storedTransactions.find(
      (transaction) => transaction.status === TipTransactionStatus.CANCELLED,
    );

    const userWallet = await this.prismaRepository.userWallet.findFirst({
      where: {
        walletType: { name: 'StoreWallet' },
        currency: { code: transaction.currencyCode },
        user: { userName: transaction.meta.creathor_username },
      },
    });

    const store = await this.prismaRepository.store.findFirst({
      where: { id: transaction.meta.store_link_id },
      include: { user: true, currency: true },
    });

    const customer = await this.prismaRepository.customer.findFirst({
      where: { email: transaction.customer.email },
    });

    // Adds to user balance
    const creditUser = this.helpers.creditUser(
      userWallet.pendingBalance.toNumber(),
      transaction.amount,
      0,
    );
    // Store income
    const storeIncome =
      (this.helpers.toCent(store.income.toNumber()) +
        this.helpers.toCent(transaction.amount)) /
      100;

    if (
      (transaction.status === 'successful' ||
        transaction.status === 'success') &&
      !isTransactionSuccessful
    ) {
      this.logger.debug(
        {
          method: this.logContext('storesTransactionResolver'),
        },
        'Resolving successful store transaction',
      );

      try {
        const [updatedStoreTransaction] =
          await this.prismaRepository.$transaction([
            this.prismaRepository.storeTransactions.update({
              where: { reference: transaction.reference },
              data: {
                status: TipTransactionStatus.SUCCESSFUL, // TODO: rename tip transaction to something more generic
                transactionId: transaction.transactionId,
              },
            }),
            this.prismaRepository.storeOrder.update({
              where: { id: initiatedTransaction.storeOrderId },
              data: { status: OrderStatus.PAID },
            }),
            this.prismaRepository.userWallet.update({
              where: { id: userWallet.id },
              data: { pendingBalance: new Prisma.Decimal(creditUser) },
            }),
            this.prismaRepository.store.update({
              where: { id: transaction.meta.store_link_id },
              data: {
                income: new Prisma.Decimal(storeIncome),
                totalOrders: store.totalOrders + 1,
              },
            }),
            this.prismaRepository.customer.update({
              where: { email: transaction.customer.email },
              data: {
                totalTransactions: customer.totalTransactions + 1,
                totalVolume: new Prisma.Decimal(
                  customer.totalVolume.toNumber() + transaction.amount,
                ),
              },
            }),
          ]);

        if (updatedStoreTransaction) {
          // track order payment
          this.platformMetrics.trackSuccessfulStoreOrderPayment(
            store.user.id,
            transaction,
          );

          // Email users about tip
          await this.notificationService.sendUserSuccessfulStoreOrderPaymentNotification(
            store.user.email,
            store.user.firstName,
            {
              storeName: store.name,
              amount: transaction.amount,
              transactionReference: transaction.reference,
              customerPhone: customer.phoneNumber,
              paymentDate: updatedStoreTransaction.createdAt,
            },
          );

          // Email customer about tip
          await this.notificationService.sendCustomerSuccessfulStoreOrderPaymentNotification(
            transaction.customer.email,
            transaction.customer.name,
            {
              storeName: store.name,
              amount: transaction.amount,
              transactionReference: transaction.reference,
              paymentDate: updatedStoreTransaction.createdAt,
            },
            productsUrls.flat(),
          );

          // Push to Remittance Queue
          await this.remittanceQueueRepository.addOrderPaymentToQueue({
            userId: userWallet.userId,
            walletId: userWallet.id,
            amount: transaction.amount,
          });
        }
      } catch (error) {
        this.logger.error(
          {
            method: this.logContext('storesTransactionResolver'),
            error,
          },
          'TRANSACTION ERROR',
        );
      }
    }

    if (transaction.status === 'failed' || transaction.status === 'cancelled') {
      if (!isTransactionCancelled && !isTransactionSuccessful) {
        await this.prismaRepository.$transaction([
          this.prismaRepository.storeTransactions.update({
            where: { reference: transaction.reference },
            data: {
              status: TipTransactionStatus.CANCELLED,
            },
          }),

          this.prismaRepository.storeOrder.update({
            where: { id: initiatedTransaction.storeOrderId },
            data: { status: OrderStatus.PAID },
          }),
        ]);

        // track store payment
        this.platformMetrics.trackUnsuccessfulStoreOrderPayment(
          store.user.id,
          transaction,
        );
      }
    }
  }
}
