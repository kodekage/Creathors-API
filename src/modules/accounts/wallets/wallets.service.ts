import { Injectable } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import { WalletTransactionsFilterDto } from 'src/dtos/wallets.dto';
import { IWalletService } from 'src/interfaces/iWalletService';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { PaginationResponse } from 'src/dtos/responses/pagination.response';
import {
  GetWalletResponse,
  WalletTransaction,
} from 'src/dtos/responses/wallet.response';
import { Helpers } from 'src/lib/services/helpers';

@Injectable()
export class WalletsService implements IWalletService {
  private readonly logContext: (functionName: string) => string;

  constructor(
    private prismaRepository: PrismaRepository,
    private readonly helper: Helpers,
    private logger: PinoLogger,
  ) {
    this.logContext = (functionName: string): string => {
      return `wallet-service.${functionName}`;
    };
  }

  public async getWallets(userId: string): Promise<GetWalletResponse[]> {
    const userWallets = await this.prismaRepository.userWallet.findMany({
      where: { user: { id: userId } },
      include: { currency: true, walletType: true },
    });

    return userWallets.map((wallet) => ({
      id: wallet.id,
      walletType: wallet.walletType.name,
      available: {
        amount: wallet.balance.toNumber(),
        currency: wallet.currency.code,
      },
      pending: {
        amount: wallet.pendingBalance.toNumber(),
        currency: wallet.currency.code,
      },
    }));
  }

  public async getWalletsTransactions(
    userId: string,
    filter: WalletTransactionsFilterDto,
  ): Promise<PaginationResponse<WalletTransaction[]>> {
    const pageNumber = this.helper.setPaginationPageNumber(filter?.pageNumber);
    const pageSize = this.helper.setPaginationPageSize(filter?.pageSize);

    const [count, transactions] = await this.prismaRepository.$transaction([
      this.prismaRepository.withdrawalTransaction.count({
        where: { userId },
      }),
      this.prismaRepository.withdrawalTransaction.findMany({
        skip: this.helper.getPaginationOffset(pageNumber, pageSize),
        take: pageSize,
        where: { userId },
        orderBy: { createdAt: 'desc' },
        include: {
          userWallet: { select: { walletType: true, currency: true } },
        },
      }),
    ]);

    const data = transactions.map((transaction) => ({
      id: transaction.id,
      status: transaction.status,
      wallet: transaction.userWallet.walletType.name,
      payment: {
        amount: transaction.amount.toNumber(),
        currency: transaction.userWallet.currency.code,
      },
      transactionReference: transaction.reference,
      createdAt: transaction.createdAt,
    }));

    return { data, count };
  }
}
