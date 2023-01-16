import { Process, Processor } from '@nestjs/bull';
import { Prisma } from '@prisma/client';
import { Job } from 'bull';
import { PinoLogger } from 'nestjs-pino';
import { IPendingTipMetaData } from 'src/interfaces/iRemittanceService';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { Helpers } from 'src/lib/services/helpers';

@Processor('remittance')
export class RemittanceConsumer {
  private readonly logContext: (functionName: string) => string;

  constructor(
    private prismaRepository: PrismaRepository,
    private readonly helpers: Helpers,
    private logger: PinoLogger,
  ) {
    this.logContext = (functionName: string): string => {
      return `remittance-consumer.${functionName}`;
    };
  }

  @Process('pendingTips')
  public async processPendingTips(job: Job<IPendingTipMetaData>) {
    this.logger.debug(
      {
        method: this.logContext('addTipToQueue'),
        job,
      },
      'Settling outstanding user tip',
    );
    const wallet = await this.prismaRepository.userWallet.findFirst({
      where: { id: job.data.walletId, userId: job.data.userId },
    });

    // service charge is 5% of the tip ammount
    const serviceCharge = job.data.amount * 0.05;

    return await this.resolvePayment(wallet, job, serviceCharge);
  }

  @Process('pendingOrderPayment')
  public async processPendingOrderPayments(job: Job<IPendingTipMetaData>) {
    this.logger.debug(
      {
        method: this.logContext('processPendingOrderPayments'),
        job,
      },
      'Settling outstanding user order payment',
    );
    const wallet = await this.prismaRepository.userWallet.findFirst({
      where: { id: job.data.walletId, userId: job.data.userId },
    });

    // service charge is 4% of the tip amount + NGN 50
    const serviceCharge = job.data.amount * 0.04 + 50;

    return await this.resolvePayment(wallet, job, serviceCharge);
  }

  private async resolvePayment(
    wallet: any,
    job: Job<IPendingTipMetaData>,
    serviceCharge: number,
  ) {
    const pendingBalance = wallet.pendingBalance.toNumber();
    const debitPendingBalance = this.helpers.debitUser(
      pendingBalance,
      job.data.amount,
      0,
    );

    // Adds to user balance
    const creditUserBalance = this.helpers.creditUser(
      wallet.balance.toNumber(),
      job.data.amount,
      serviceCharge,
    );

    await this.prismaRepository.userWallet.update({
      where: { id: job.data.walletId },
      data: {
        balance: new Prisma.Decimal(creditUserBalance),
        pendingBalance: new Prisma.Decimal(debitPendingBalance),
      },
    });

    return {};
  }
}
