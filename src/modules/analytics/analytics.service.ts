import { Injectable } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import { IAnalyticsService } from 'src/interfaces/iAnalyticsService';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { TipTransactionStatus } from '@prisma/client';
import { Helpers } from 'src/lib/services/helpers';
import { UserAnalyticsResponse } from 'src/lib/responses/analytics.response';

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
    const currentDateISOString = new Date().toISOString();
    const lastWeekDateIsoString = this.helper.getLastWeeksDate().toISOString();
    const defaultCurrency = await this.prismaRepository.currency.findFirst({
      where: { code: 'NGN' },
      select: { id: true, code: true },
    });

    const [lastWeekTipSum, currentWeekTipSum, userWalletsSum] =
      await this.prismaRepository.$transaction([
        this.prismaRepository.tipTransaction.aggregate({
          _sum: { amount: true },
          where: {
            userId,
            status: TipTransactionStatus.SUCCESSFUL,
            createdAt: { lte: lastWeekDateIsoString },
            currencyId: defaultCurrency.id,
          },
        }),
        this.prismaRepository.tipTransaction.aggregate({
          _sum: { amount: true },
          where: {
            userId,
            status: TipTransactionStatus.SUCCESSFUL,
            createdAt: { lte: currentDateISOString },
            currencyId: defaultCurrency.id,
          },
        }),
        this.prismaRepository.userWallet.aggregate({
          _sum: { balance: true },
          where: { userId, currencyId: defaultCurrency.id },
        }),
      ]);

    const tipPercentageChange =
      lastWeekTipSum._sum.amount !== null
        ? this.helper.percentageChange(
            lastWeekTipSum._sum.amount.toNumber(),
            currentWeekTipSum._sum.amount.toNumber(),
          )
        : currentWeekTipSum._sum.amount;
    const balancePercentageChange =
      userWalletsSum._sum.balance !== null
        ? this.helper.percentageChange(
            userWalletsSum._sum.balance.toNumber(),
            currentWeekTipSum._sum.amount.toNumber(),
          )
        : userWalletsSum._sum.balance;

    // Compose analytics
    const analytics: UserAnalyticsResponse = {
      tips: {
        totalAmount: Number(currentWeekTipSum._sum.amount),
        currency: defaultCurrency.code,
        percentageChange: Number(tipPercentageChange),
      },
      balance: {
        totalAmount: Number(userWalletsSum._sum.balance.toFixed(2)),
        currency: defaultCurrency.code,
        percentageChange: Number(balancePercentageChange.toFixed(2)),
      },
    };

    return currentWeekTipSum._sum.amount ? analytics : null;
  }
}
