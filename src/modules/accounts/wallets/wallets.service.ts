import { Injectable } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import { IWalletService } from 'src/interfaces/iWalletService';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { GetWalletResponse } from 'src/lib/responses/wallet.response';

@Injectable()
export class WalletsService implements IWalletService {
  private readonly logContext: (functionName: string) => string;

  constructor(
    private prismaRepository: PrismaRepository,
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
      income: {
        amount: wallet.balance.toNumber(),
        currency: wallet.currency.code,
      },
    }));
  }
}
