import { Injectable } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import { IAnalyticsService } from 'src/interfaces/iAnalyticsService';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { TipTransactionStatus } from '@prisma/client';
import { Helpers } from 'src/lib/services/helpers';
import { UserAnalyticsResponse } from 'src/dtos/responses/analytics.response';

@Injectable()
export class AnalyticsService implements IAnalyticsService {
  private readonly logContext: (functionName: string) => string;

  constructor(
    private prismaRepository: PrismaRepository,
    private helper: Helpers,
    private logger: PinoLogger,
  ) {
    this.logContext = (functionName: string): string => {
      return `analytics-service.${functionName}`;
    };
  }

  // TODO: Have concerns about the currency
  public async userAnalytics(
    userId: string,
  ): Promise<UserAnalyticsResponse | null> {
    const defaultCurrency = await this.prismaRepository.currency.findFirst({
      where: { code: 'NGN' },
      select: { id: true, code: true },
    });

    const [tipPercentageChange, totalTipAmount] = await this.tipsAnalytics(
      userId,
      defaultCurrency.id,
    );

    const [
      storeOrderPercentageChange,
      totalStoreOrderAmount,
      totalStores,
      totalStoreTransactions,
    ] = await this.shopsAnalytics(userId, defaultCurrency.id);

    const userWalletsSum = await this.prismaRepository.userWallet.aggregate({
      _sum: { balance: true },
      where: { userId, currencyId: defaultCurrency.id },
    });

    const balancePercentageChange =
      userWalletsSum._sum.balance !== null
        ? this.helper.percentageChange(
            userWalletsSum._sum.balance.toNumber(),
            totalTipAmount,
          )
        : userWalletsSum._sum.balance;

    // Compose analytics
    const analytics: UserAnalyticsResponse = {
      tips: {
        totalAmount: totalTipAmount,
        currency: defaultCurrency.code,
        percentageChange: tipPercentageChange,
      },
      stores: {
        totalAmount: totalStoreOrderAmount,
        currency: defaultCurrency.code,
        percentageChange: storeOrderPercentageChange,
        stores: totalStores,
        sales: totalStoreTransactions,
        customers: totalStoreTransactions,
      },
      balance: {
        totalAmount: Number(userWalletsSum._sum.balance.toFixed(2)),
        currency: defaultCurrency.code,
        percentageChange: Number(balancePercentageChange.toFixed(2)),
      },
      totalAmount: totalTipAmount + totalStoreOrderAmount,
      currency: defaultCurrency.code,
    };

    return !!totalTipAmount || !!totalStoreOrderAmount ? analytics : null;
  }

  private async tipsAnalytics(
    userId: string,
    currencyId: string,
  ): Promise<number[]> {
    const currentMonth = new Date().getMonth();
    const lastMonth = this.helper.getLastMonthDate().getMonth();

    const successfulTransactions =
      await this.prismaRepository.tipTransaction.findMany({
        where: {
          userId,
          status: TipTransactionStatus.SUCCESSFUL,
          currencyId: currencyId,
        },
      });

    const lastMonthTipSum =
      successfulTransactions.reduce((prev, current) => {
        if (current.createdAt.getMonth() == lastMonth)
          return prev + current.amount.toNumber();
      }, 0) || 0;

    const currentMonthTipSum =
      successfulTransactions.reduce((prev, current) => {
        if (current.createdAt.getMonth() == currentMonth)
          return prev + current.amount.toNumber();
      }, 0) || 0;

    const tipPercentageChange = this.helper.percentageChange(
      lastMonthTipSum,
      currentMonthTipSum,
    );

    const totalTipAmount =
      successfulTransactions.reduce((prev, current) => {
        return prev + current.amount.toNumber();
      }, 0) || 0;

    return [tipPercentageChange, totalTipAmount];
  }

  private async shopsAnalytics(
    userId: string,
    currencyId: string,
  ): Promise<any> {
    const currentMonth = new Date().getMonth();
    const lastMonth = this.helper.getLastMonthDate().getMonth();

    const successfulTransactions =
      await this.prismaRepository.storeTransactions.findMany({
        where: {
          userId,
          status: TipTransactionStatus.SUCCESSFUL,
          currencyId,
        },
      });

    const stores = await this.prismaRepository.store.findMany({
      where: { userId },
    });

    const lastMonthTipSum =
      successfulTransactions.reduce((prev, current) => {
        if (current.createdAt.getMonth() == lastMonth)
          return prev + current.amount.toNumber();
      }, 0) || 0;

    const currentMonthTipSum =
      successfulTransactions.reduce((prev, current) => {
        if (current.createdAt.getMonth() == currentMonth)
          return prev + current.amount.toNumber();
      }, 0) || 0;

    const storeOrderPercentageChange = this.helper.percentageChange(
      lastMonthTipSum,
      currentMonthTipSum,
    );

    const totalStoreOrderAmount =
      successfulTransactions.reduce((prev, current) => {
        return prev + current.amount.toNumber();
      }, 0) || 0;

    return [
      storeOrderPercentageChange,
      totalStoreOrderAmount,
      stores.length,
      successfulTransactions.length,
    ];
  }
}
