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
    const currentMonth = new Date().getMonth();
    const lastMonth = this.helper.getLastMonthDate().getMonth();
    const defaultCurrency = await this.prismaRepository.currency.findFirst({
      where: { code: 'NGN' },
      select: { id: true, code: true },
    });

    const successfulTransactions =
      await this.prismaRepository.tipTransaction.findMany({
        where: {
          userId,
          status: TipTransactionStatus.SUCCESSFUL,
          currencyId: defaultCurrency.id,
        },
      });

    const userWalletsSum = await this.prismaRepository.userWallet.aggregate({
      _sum: { balance: true },
      where: { userId, currencyId: defaultCurrency.id },
    });

    const totalTipAmount =
      successfulTransactions.reduce((prev, current) => {
        return prev + current.amount.toNumber();
      }, 0) || 0;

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
      balance: {
        totalAmount: Number(userWalletsSum._sum.balance.toFixed(2)),
        currency: defaultCurrency.code,
        percentageChange: Number(balancePercentageChange.toFixed(2)),
      },
      totalAmount: totalTipAmount,
    };

    return userWalletsSum._sum.balance.toNumber() === 0 ? null : analytics;
  }
}
