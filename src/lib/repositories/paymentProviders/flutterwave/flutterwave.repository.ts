import { HttpService } from '@nestjs/axios';
import {
  BadRequestException,
  CACHE_MANAGER,
  Inject,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AxiosRequestConfig, AxiosResponse } from 'axios';
import { Cache } from 'cache-manager';
import { PinoLogger } from 'nestjs-pino';
import {
  IFlutterwaveBank,
  IPaymentProvider,
} from 'src/interfaces/iPaymentProvider';
import {
  SupportedBanksResponse,
  VerifyBankAccountResponse,
} from 'src/lib/responses/paymentProviders.response';

interface FLWAccountVerificationResponse {
  account_number: string;
  account_name: string;
}

@Injectable()
export class FlutterwaveRepository implements IPaymentProvider {
  private readonly logContext: (functionName: string) => string;

  /**
   * Setups request configuration to Flutterwave API
   *
   * @returns AxiosRequestConfig
   */
  private requestConfig(): AxiosRequestConfig {
    return {
      baseURL: this.configService.get('flutterwaveConfig').url,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${
          this.configService.get('flutterwaveConfig').secretKey
        }`,
      },
    };
  }

  constructor(
    private readonly httpService: HttpService,
    private readonly logger: PinoLogger,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private readonly configService: ConfigService,
  ) {
    this.logContext = (functionName: string): string => {
      return `flutterwave-repository.${functionName}`;
    };
  }

  public async verifyBankAccount(
    accountNumber: string,
    bankCode: string,
  ): Promise<VerifyBankAccountResponse> {
    const payload = {
      account_number: accountNumber,
      account_bank: bankCode,
    };
    try {
      const response: AxiosResponse<{ data: FLWAccountVerificationResponse }> =
        await this.httpService
          .post('/accounts/resolve', payload, this.requestConfig())
          .toPromise();

      return {
        accountName: response.data.data.account_name,
        accountNumber: response.data.data.account_number,
      };
    } catch (error) {
      this.logger.error({
        method: this.logContext('verifyBankAccount'),
        error,
      });
      throw new BadRequestException({
        ...error,
        message: 'Account not verified',
      });
    }
  }

  public async getSupportedBanks(
    country: string,
  ): Promise<SupportedBanksResponse[]> {
    const CACHE_KEY = 'FlutterwaveBankList';
    const cache: SupportedBanksResponse[] = await this.cacheManager.get(
      CACHE_KEY,
    );

    if (cache) {
      this.logger.info({ method: this.logContext('getBanks') }, 'Cache hit');

      return cache;
    }

    this.logger.info(
      { method: this.logContext('getBanks') },
      'Cache miss, fetching bank list',
    );

    try {
      const response: AxiosResponse<{ data: IFlutterwaveBank[] }> =
        await this.httpService
          .get(`/banks/${country}`, this.requestConfig())
          .toPromise();

      this.logger.debug(
        { method: this.logContext('getBanks') },
        'Fetched bank list',
      );

      const result: SupportedBanksResponse[] = response.data.data
        .map((item) => ({
          id: String(item.id),
          code: item.code,
          name: item.name,
        }))
        .sort((a, b) => {
          if (a.name > b.name) {
            return 1;
          }

          if (a.name < b.name) {
            return -1;
          }

          return 0;
        });

      // Cache Bank List for 30 days
      await this.cacheManager.set(CACHE_KEY, result, {
        ttl: 2592000000,
      });

      this.logger.debug(
        { method: this.logContext('getBanks') },
        'Cached bank list for 30 days',
      );

      return result;
    } catch (error) {
      this.logger.error({
        method: this.logContext('getSupportedBanks'),
        error,
      });
      throw new BadRequestException(error);
    }
  }
}
