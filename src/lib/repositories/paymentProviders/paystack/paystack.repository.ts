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
import { InitiatePaymentDTO } from 'src/dtos/remittance.dto';
import { TransactionTypes } from 'src/enums/app';
import {
  IInitiateTransfer,
  IPaymentPlan,
  IPaymentProvider,
} from 'src/interfaces/iPaymentProvider';
import {
  ICreatePaystackTransferRecipient,
  IPaystackBank,
  IPaystackBankVerification,
  IPaystackCheckoutPayload,
  IPaystackTransferRecipientResponse,
  IPaystackTransfers,
} from 'src/interfaces/IPaystack';
import {
  IPaymentProviderVerifiedTransactionPayload,
  IPaymentProviderVerifiedTransferPayload,
} from 'src/interfaces/iWebhookHandler';
import {
  VerifyBankAccountResponse,
  SupportedBanksResponse,
  CreatePaymentLinkResponse,
  CreatePaymentPlanResponse,
  InitiateWithdrawalResponse,
} from 'src/dtos/responses/paymentProviders.response';

@Injectable()
export class PaystackRepository implements IPaymentProvider {
  private readonly logContext: (functionName: string) => string;

  /**
   * Setups request configuration to Paystack API
   *
   * @returns AxiosRequestConfig
   */
  private requestConfig(): AxiosRequestConfig {
    return {
      baseURL: this.configService.get('paystackConfig').url,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${
          this.configService.get('paystackConfig').secretKey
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
      return `paystack-repository.${functionName}`;
    };
  }

  public async verifyBankAccount(
    accountNumber: string,
    bankCode: string,
  ): Promise<VerifyBankAccountResponse> {
    this.logger.info(
      { method: this.logContext('verifyBankAccount'), accountNumber, bankCode },
      'Validating account details',
    );

    try {
      const response: AxiosResponse<{ data: IPaystackBankVerification }> =
        await this.httpService
          .get(
            `/bank/resolve?account_number=${accountNumber}&bank_code=${bankCode}`,
            this.requestConfig(),
          )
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
    country?: string,
  ): Promise<SupportedBanksResponse[]> {
    const CACHE_KEY = 'PaystackBankList';
    const cache: SupportedBanksResponse[] = await this.cacheManager.get(
      CACHE_KEY,
    );
    const countryCode = country === 'ng' ? 'nigeria' : country;

    if (cache) {
      this.logger.info({ method: this.logContext('getBanks') }, 'Cache hit');

      return cache;
    }

    this.logger.info(
      { method: this.logContext('getBanks') },
      'Cache miss, fetching bank list',
    );

    try {
      const response: AxiosResponse<{ data: IPaystackBank[] }> =
        await this.httpService
          .get(`/bank?country=${countryCode}`, this.requestConfig())
          .toPromise();

      this.logger.debug(
        { method: this.logContext('getBanks'), response: response.data.data },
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

  public async createStoreOrderPaymentLink(
    data: InitiatePaymentDTO,
    storeId: string,
  ): Promise<CreatePaymentLinkResponse> {
    try {
      const payload: IPaystackCheckoutPayload = {
        reference: data.transactionReference,
        amount: String(data.amount * 100),
        email: data.customer.email,
        currency: data.currency,
        callback_url: `${data.redirectUrl}?status=successful`,
        metadata: {
          trnx: {
            transaction_type: TransactionTypes.STORE,
            creathor_username: data.creathor.username,
            store_link_id: storeId,
          },
          customer: data.customer,
        },
      };

      const response = await this.httpService
        .post('/transaction/initialize', payload, this.requestConfig())
        .toPromise();

      this.logger.debug(
        {
          method: this.logContext('createStoreOrderPaymentLink'),
          payment: response.data,
        },
        'Payment link generated',
      );

      return { link: response.data.data.authorization_url };
    } catch (error) {
      this.logger.error(
        {
          method: this.logContext('createStoreOrderPaymentLink'),
          error,
        },
        'Could not generate payment link',
      );
      throw new BadRequestException(error);
    }
  }

  public async createTipPaymentLink(
    data: InitiatePaymentDTO,
    tipLinkId: string,
  ): Promise<CreatePaymentLinkResponse> {
    try {
      const payload: IPaystackCheckoutPayload = {
        reference: data.transactionReference,
        amount: String(data.amount * 100),
        email: data.customer.email,
        currency: data.currency,
        callback_url: `${data.redirectUrl}?status=successful`,
        metadata: {
          trnx: {
            transaction_type: TransactionTypes.TIPS,
            creathor_username: data.creathor.username,
            tip_link_id: tipLinkId,
          },
          customer: data.customer,
        },
      };

      const response = await this.httpService
        .post('/transaction/initialize', payload, this.requestConfig())
        .toPromise();

      this.logger.debug(
        {
          method: this.logContext('createTipPaymentLink'),
          payment: response.data,
        },
        'Payment link generated',
      );

      return { link: response.data.data.authorization_url };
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
      const payload: IPaystackCheckoutPayload = {
        reference: data.transactionReference,
        amount: String(data.amount * 100),
        email: data.customer.email,
        currency: data.currency,
        callback_url: data.redirectUrl,
        metadata: {
          trnx: {
            transaction_type: TransactionTypes.TIPS,
            creathor_username: data.creathor.username,
            tip_link_id: tipLinkId,
          },
          customer: data.customer,
        },
        plan: data.planToken,
      };

      const response = await this.httpService
        .post('/transaction/initialize', payload, this.requestConfig())
        .toPromise();

      this.logger.debug(
        {
          method: this.logContext('createTipPaymentLink'),
          payment: response.data,
        },
        'Payment link generated',
      );

      return { link: response.data.data.authorization_url };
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
      const requestPayload = {
        amount: payload.amount * 100,
        name: payload.name,
        interval: payload.interval,
      };

      const response = await this.httpService
        .post('/plan', requestPayload, this.requestConfig())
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
        planToken: response.data.data.plan_code,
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
          `/transaction/verify/${transactionReference}`,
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
        reference: response.data.data.reference,
        amount: response.data.data.amount / 100,
        status: response.data.data.status,
        currencyCode: response.data.data.currency,
        customer: {
          name: response.data.data.metadata.customer.name,
          email: response.data.data.metadata.customer.email,
        },
        meta: {
          creathor_username: response.data.data.metadata.trnx.creathor_username,
          transaction_type: response.data.data.metadata.trnx.transaction_type,
          tip_link_id: response.data.data.metadata.trnx?.tip_link_id,
          store_link_id: response.data.data.metadata.trnx?.store_link_id,
          affiliate_link_id:
            response.data.data.metadata.trnx?.affiliate_link_id,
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
      const recipientPayload: ICreatePaystackTransferRecipient = {
        type: 'nuban',
        account_number: data.accountNumber,
        bank_code: data.accountBankCode,
        currency: data.currencyCode,
        name: data.user.fullname,
        metadata: {
          transaction_type: TransactionTypes.WITHDRAWAL,
          creathor_username: data.user.username,
          user_wallet_id: data.user.walletId,
        },
      };

      const recipient = await this.createTransferRecipient(recipientPayload);

      const body: IPaystackTransfers = {
        reference: data.reference.toLowerCase(),
        reason: data.narration,
        amount: data.amount * 100, // Amount in kobo
        currency: data.currencyCode,
        recipient: recipient.recipient_code,
        source: 'balance',
      };

      this.logger.debug(
        {
          method: this.logContext('initiateTransfer'),
          payload: body,
          recipientPayload,
        },
        'Transfer payload',
      );

      const response = await this.httpService
        .post('/transfer', body, this.requestConfig())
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
        amount: response.data.data.ammount / 100, // revert from kobo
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
        .get(`/transfer/verify/${transferId}`, this.requestConfig())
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
        amount: response.data.data.amount / 100,
        status: response.data.data.status,
        currencyCode: response.data.data.currency,
        meta: {
          creathor_username:
            response.data.data.recipient.metadata.creathor_username,
          transaction_type:
            response.data.data.recipient.metadata.transaction_type,
          user_wallet_id: response.data.data.recipient.metadata?.user_wallet_id,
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

  private async createTransferRecipient(
    data: ICreatePaystackTransferRecipient,
  ): Promise<IPaystackTransferRecipientResponse> {
    try {
      const response = await this.httpService
        .post(`/transferrecipient`, data, this.requestConfig())
        .toPromise();

      this.logger.debug(
        {
          method: this.logContext('createTransferRecipient'),
          response: response.data,
        },
        'Transfer recipient created',
      );

      return { recipient_code: response.data.data.recipient_code };
    } catch (error) {
      this.logger.error(
        {
          method: this.logContext('createTransferRecipient'),
          error,
        },
        'Could not create transfer recipient',
      );
      throw new BadRequestException(error);
    }
  }
}
