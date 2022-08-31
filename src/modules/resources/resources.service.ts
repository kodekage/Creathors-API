import { Injectable } from '@nestjs/common';
import { Status } from '@prisma/client';
import { iResourcesServices } from 'src/interfaces/iResourcesService';
import { FlutterwaveRepository } from 'src/lib/repositories/paymentProviders/flutterwave/flutterwave.repository';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { SupportedBanksResponse } from 'src/lib/responses/paymentProviders.response';
import { CurrencyResponse } from 'src/lib/responses/resources.response';

@Injectable()
export class ResourcesService implements iResourcesServices {
  constructor(
    private prismaRepository: PrismaRepository,
    private paymentProvider: FlutterwaveRepository,
  ) {}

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
