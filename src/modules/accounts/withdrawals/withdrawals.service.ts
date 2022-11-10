import { Injectable } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import { WithdrawalAccountDto } from 'src/dtos/account.dto';
import { IWithdrawalAccountsService } from 'src/interfaces/iWithdrawalAccountsService';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { VerifyBankAccountResponse } from 'src/lib/responses/paymentProviders.response';
import { WithdrawalAccountResponse } from 'src/lib/responses/withdrawalAccount.response';
// import { FlutterwaveRepository } from 'src/lib/repositories/paymentProviders/flutterwave/flutterwave.repository';
import { PaymentHandlerFactory } from 'src/factories/paymentHandler';
import { IPaymentProvider } from 'src/interfaces/iPaymentProvider';
import { PaymentProviders } from 'src/enums/paymentProviders';

@Injectable()
export class WithdrawalAccountsService implements IWithdrawalAccountsService {
  private readonly logContext: (functionName: string) => string;
  private readonly paymentProvider: IPaymentProvider;

  constructor(
    private prismaRepository: PrismaRepository,
    private logger: PinoLogger,
    // private paymentProvider: FlutterwaveRepository,
    private paymentHandler: PaymentHandlerFactory,
  ) {
    this.logContext = (functionName: string): string => {
      return `withdrawal-service.${functionName}`;
    };

    this.paymentProvider = this.paymentHandler.findOne(
      process.env.PAYMENT_HANDLER as PaymentProviders,
    );
  }

  public async addWithdrawalAccount(
    userId: string,
    body: WithdrawalAccountDto,
  ): Promise<WithdrawalAccountResponse> {
    this.logger.info(
      { method: this.logContext('addWithdrawalAccount') },
      'Adding new withdrawal account',
    );

    const account = await this.prismaRepository.withdrawalAccount.create({
      select: {
        currency: true,
        id: true,
        accountName: true,
        accountNumber: true,
        bankCode: true,
        bankName: true,
      },
      data: {
        userId: userId,
        bankCode: body.bankCode,
        bankName: body.bankName,
        accountNumber: body.number,
        currencyId: body.currencyId,
        accountName: body.name,
      },
    });

    const response: WithdrawalAccountResponse = {
      id: account.id,
      name: account.accountName,
      number: account.accountNumber,
      bankCode: account.bankCode,
      bankName: account.bankName,
      currency: {
        code: account.currency.code,
        symbol: account.currency.symbol,
      },
    };

    return response;
  }

  public async getWithdrawalAccounts(
    userId: string,
  ): Promise<WithdrawalAccountResponse[]> {
    this.logger.info(
      { method: this.logContext('getWithdrawalAccounts') },
      'Adding new withdrawal account',
    );

    const result = await this.prismaRepository.withdrawalAccount.findMany({
      select: {
        currency: true,
        id: true,
        accountName: true,
        accountNumber: true,
        bankCode: true,
        bankName: true,
      },
      where: { userId },
    });

    const response: WithdrawalAccountResponse[] = result.map((account) => ({
      id: account.id,
      name: account.accountName,
      number: account.accountNumber,
      bankCode: account.bankCode,
      bankName: account.bankName,
      currency: {
        code: account.currency.code,
        symbol: account.currency.symbol,
      },
    }));

    return response;
  }

  public async removeWithdrawalAccount(
    accountId: string,
  ): Promise<WithdrawalAccountResponse> {
    this.logger.info(
      { method: this.logContext('removeWithdrawalAccount') },
      'Removing withdrawal account',
    );

    const account = await this.prismaRepository.withdrawalAccount.delete({
      select: {
        currency: true,
        id: true,
        accountName: true,
        accountNumber: true,
        bankCode: true,
        bankName: true,
      },
      where: { id: accountId },
    });

    const response: WithdrawalAccountResponse = {
      id: account.id,
      name: account.accountName,
      number: account.accountNumber,
      bankCode: account.bankCode,
      bankName: account.bankName,
      currency: {
        code: account.currency.code,
        symbol: account.currency.symbol,
      },
    };

    return response;
  }

  public async verifyWithdrawalAccount(
    accountNumber: string,
    bankCode: string,
  ): Promise<VerifyBankAccountResponse> {
    const result = await this.paymentProvider.verifyBankAccount(
      accountNumber,
      bankCode,
    );

    return result;
  }
}
