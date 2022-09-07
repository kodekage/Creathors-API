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
  InitiatePaymentDTO,
  InitiateReocurringPaymentDTO,
} from 'src/dtos/remittance.dto';
import { TransactionTypes } from 'src/enums/app';
import {
  IFlutterwaveBank,
  IFlutterwaveBankVerification,
  IFlutterwaveCheckoutPayload,
  IFlutterwavePaymentPlan,
} from 'src/interfaces/iFlutterwave';
import { IPaymentProvider } from 'src/interfaces/iPaymentProvider';
import {
  CreatePaymentLinkResponse,
  CreatePaymentPlanResponse,
  SupportedBanksResponse,
  VerifyBankAccountResponse,
} from 'src/lib/responses/paymentProviders.response';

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
      const response: AxiosResponse<{ data: IFlutterwaveBankVerification }> =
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

  public async createTipPaymentLink(
    data: InitiatePaymentDTO,
    tipLinkId: string,
  ): Promise<CreatePaymentLinkResponse> {
    try {
      const payload: IFlutterwaveCheckoutPayload = {
        tx_ref: data.transactionReference,
        amount: data.amount,
        currency: data.currency,
        redirect_url: data.redirectUrl,
        customer: {
          name: data.customer.name,
          email: data.customer.email,
          phonenumber: data.customer.phone,
          payment_description: data.customer.message,
        },
        meta: {
          transaction_type: TransactionTypes.TIPS,
          creathor_username: data.creathor.username,
          tip_link_id: tipLinkId,
        },
      };

      const response = await this.httpService
        .post('/payments', payload)
        .toPromise();

      this.logger.debug(
        {
          method: this.logContext('createTipPaymentLink'),
          payment: response.data,
        },
        'Payment link generated',
      );

      return { link: response.data.data.link };
    } catch (error) {
      this.logger.error(
        {
          method: this.logContext('createTipPaymentLink'),
          error,
        },
        'Could not generate payment link',
      );
      throw new BadRequestException(error);
    }
  }

  public async createReocurringTipPaymentLink(
    data: InitiateReocurringPaymentDTO,
    tipLinkId: string,
  ): Promise<CreatePaymentLinkResponse> {
    try {
      const payload: IFlutterwaveCheckoutPayload = {
        tx_ref: data.transactionReference,
        amount: data.amount,
        currency: data.currency,
        redirect_url: data.redirectUrl,
        customer: {
          name: data.customer.name,
          email: data.customer.email,
          phonenumber: data.customer.phone,
          payment_description: data.customer.message,
        },
        meta: {
          transaction_type: TransactionTypes.TIPS,
          creathor_username: data.creathor.username,
          tip_link_id: tipLinkId,
        },
        payment_plan: data.planId,
      };

      const response = await this.httpService
        .post('/payments', payload)
        .toPromise();

      this.logger.debug(
        {
          method: this.logContext('createReocurringTipPaymentLink'),
          payment: response.data,
        },
        'Payment link generated',
      );

      return { link: response.data.data.link };
    } catch (error) {
      this.logger.error(
        {
          method: this.logContext('createReocurringTipPaymentLink'),
          error,
        },
        'Could not generate reoccuring payment link',
      );
      throw new BadRequestException(error);
    }
  }

  public async createPaymentPlan(
    payload: IFlutterwavePaymentPlan,
  ): Promise<CreatePaymentPlanResponse> {
    try {
      const response = await this.httpService
        .post('/payment-plans', payload)
        .toPromise();

      this.logger.debug(
        {
          method: this.logContext('createPaymentPlan'),
          payment: response.data,
        },
        'Payment plan generated',
      );

      return {
        planId: response.data.data.id,
        planToken: response.data.data.plan_token,
      };
    } catch (error) {
      this.logger.error(
        {
          method: this.logContext('createPaymentPlan'),
          error,
        },
        'Could not generate payment plan',
      );
      throw new BadRequestException(error);
    }
  }
}
