import { Injectable } from '@nestjs/common';
import { Status } from '@prisma/client';
import { PaymentProviders } from 'src/enums/paymentProviders';
import { PaymentHandlerFactory } from 'src/factories/paymentHandler';
import { IPaymentProvider } from 'src/interfaces/iPaymentProvider';
import { iResourcesServices } from 'src/interfaces/iResourcesService';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { SupportedBanksResponse } from 'src/dtos/responses/paymentProviders.response';
import { CurrencyResponse } from 'src/dtos/responses/resources.response';

@Injectable()
export class ResourcesService implements iResourcesServices {
  private readonly paymentProvider: IPaymentProvider;

  constructor(
    private prismaRepository: PrismaRepository,
    private paymentHandler: PaymentHandlerFactory,
  ) {
    this.paymentProvider = this.paymentHandler.findOne(
      process.env.PAYMENT_HANDLER as PaymentProviders,
    );
  }

  public async getActiveCurrencies(): Promise<CurrencyResponse[]> {
    const currencies = await this.prismaRepository.currency.findMany({
      where: { status: Status.ENABLED },
      select: { id: true, code: true },
    });

    return currencies;
  }

  public async getSupportedBanks(
    country: string,
  ): Promise<SupportedBanksResponse[]> {
    const banks = await this.paymentProvider.getSupportedBanks(country);

    return banks;
  }
}
