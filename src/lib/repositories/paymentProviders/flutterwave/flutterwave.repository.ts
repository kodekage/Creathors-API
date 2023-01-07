import { HttpService } from '@nestjs/axios';
import {
  BadRequestException,
  CACHE_MANAGER,
  Inject,
  Injectable,
  NotImplementedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AxiosRequestConfig, AxiosResponse } from 'axios';
import { Cache } from 'cache-manager';
import { PinoLogger } from 'nestjs-pino';
import { InitiatePaymentDTO } from 'src/dtos/remittance.dto';
import { TransactionTypes } from 'src/enums/app';
import {
  IFlutterwaveBank,
  IFlutterwaveBankVerification,
  IFlutterwaveCheckoutPayload,
  IFlutterwaveTransfers,
} from 'src/interfaces/iFlutterwave';
import {
  IInitiateTransfer,
  IPaymentPlan,
  IPaymentProvider,
} from 'src/interfaces/iPaymentProvider';
import {
  IPaymentProviderVerifiedTransactionPayload,
  IPaymentProviderVerifiedTransferPayload,
} from 'src/interfaces/iWebhookHandler';
import {
  CreatePaymentLinkResponse,
  CreatePaymentPlanResponse,
  InitiateWithdrawalResponse,
  SupportedBanksResponse,
  VerifyBankAccountResponse,
} from 'src/dtos/responses/paymentProviders.response';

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
        amount: String(data.amount),
        currency: data.currency,
        redirect_url: data.redirectUrl,
        customer: {
          name: data.customer.name,
          email: data.customer.email,
        },
        meta: {
          transaction_type: TransactionTypes.TIPS,
          creathor_username: data.creathor.username,
          tip_link_id: tipLinkId,
        },
      };

      const response = await this.httpService
        .post('/payments', payload, this.requestConfig())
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
    data: InitiatePaymentDTO,
    tipLinkId: string,
  ): Promise<CreatePaymentLinkResponse> {
    try {
      const payload: IFlutterwaveCheckoutPayload = {
        tx_ref: data.transactionReference,
        amount: String(data.amount),
        currency: data.currency,
        redirect_url: data.redirectUrl,
        customer: {
          name: data.customer.name,
          email: data.customer.email,
        },
        meta: {
          transaction_type: TransactionTypes.TIPS,
          creathor_username: data.creathor.username,
          tip_link_id: tipLinkId,
        },
        payment_plan: data.planId,
      };

      const response = await this.httpService
        .post('/payments', payload, this.requestConfig())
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
    payload: IPaymentPlan,
  ): Promise<CreatePaymentPlanResponse> {
    try {
      const response = await this.httpService
        .post('/payment-plans', payload, this.requestConfig())
        .toPromise();

      this.logger.debug(
        {
          method: this.logContext('createPaymentPlan'),
          payment: response.data.data,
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

  public async verifyTransaction(
    transactionReference: string,
  ): Promise<IPaymentProviderVerifiedTransactionPayload> {
    try {
      const response = await this.httpService
        .get(
          `/transactions/verify_by_reference?tx_ref=${transactionReference}`,
          this.requestConfig(),
        )
        .toPromise();

      this.logger.debug(
        {
          method: this.logContext('verifyTransaction'),
          response: response.data,
        },
        'Transaction verified',
      );

      return {
        transactionId: response.data.data.id,
        reference: response.data.data.tx_ref,
        amount: response.data.data.amount,
        status: response.data.data.status,
        currencyCode: response.data.data.currency,
        customer: {
          name: response.data.data.customer.name,
          email: response.data.data.customer.email,
        },
        meta: {
          creathor_username: response.data.data.meta.creathor_username,
          transaction_type: response.data.data.meta.transaction_type,
          tip_link_id: response.data.data.meta?.tip_link_id,
          store_link_id: response.data.data.meta?.store_link_id,
          affiliate_link_id: response.data.data.meta?.affiliate_link_id,
        },
      };
    } catch (error) {
      this.logger.error(
        {
          method: this.logContext('verifyTransaction'),
          error,
        },
        'Could not verify transaction',
      );
      throw new BadRequestException(error);
    }
  }

  public async initiateTransfer(
    data: IInitiateTransfer,
  ): Promise<InitiateWithdrawalResponse> {
    try {
      const body: IFlutterwaveTransfers = {
        reference: data.reference,
        account_bank: data.accountBankCode,
        account_number: data.accountNumber,
        narration: data.narration,
        amount: data.amount,
        currency: data.currencyCode,
        meta: {
          transaction_type: TransactionTypes.WITHDRAWAL,
          creathor_username: data.user.username,
          user_wallet_id: data.user.walletId,
        },
      };
      const response = await this.httpService
        .post('/transfers', body, this.requestConfig())
        .toPromise();

      this.logger.debug(
        {
          method: this.logContext('initiateTransfer'),
          data: response.data.data,
        },
        'Transfer request initiated',
      );

      return {
        status: response.data.data.status,
        reference: response.data.data.reference,
        id: response.data.data.id,
        amount: response.data.data.ammount,
      };
    } catch (error) {
      this.logger.error(
        {
          method: this.logContext('initiateTransfer'),
          error,
        },
        'Could not initiate transfer',
      );
      throw new BadRequestException(error);
    }
  }

  public async verifyTransfer(
    transferId: number,
  ): Promise<IPaymentProviderVerifiedTransferPayload> {
    try {
      const response = await this.httpService
        .get(`/transfers/${transferId}`, this.requestConfig())
        .toPromise();

      this.logger.debug(
        {
          method: this.logContext('verifyTransfer'),
          response: response.data.data,
        },
        'Transfer verified',
      );

      return {
        transactionId: response.data.data.id,
        reference: response.data.data.reference,
        amount: response.data.data.amount,
        status: response.data.data.status,
        currencyCode: response.data.data.currency,
        meta: {
          creathor_username: response.data.data.meta.creathor_username,
          transaction_type: response.data.data.meta.transaction_type,
          user_wallet_id: response.data.data.meta?.user_wallet_id,
        },
      };
    } catch (error) {
      this.logger.error(
        {
          method: this.logContext('verifyTransfer'),
          error,
        },
        'Could not verify transfer',
      );
      throw new BadRequestException(error);
    }
  }

  public async createStoreOrderPaymentLink(
    payload: InitiatePaymentDTO,
    storeId: string,
  ): Promise<CreatePaymentLinkResponse> {
    throw new NotImplementedException(
      `Method not implemented ${payload} ${storeId}`,
    );
  }
}
