import { InitiatePaymentDTO } from 'src/dtos/remittance.dto';
import {
  CreatePaymentLinkResponse,
  CreatePaymentPlanResponse,
  InitiateWithdrawalResponse,
  SupportedBanksResponse,
  VerifyBankAccountResponse,
} from 'src/dtos/responses/paymentProviders.response';
import { IPaymentProviderVerifiedTransactionPayload } from './iWebhookHandler';

export interface IPaymentPlan {
  amount: number;
  name: string;
  interval: string;
  currency: string;
}

/**
 * Port interface for integrated payment providers
 */
export interface IPaymentProvider {
  /**
   *  Method for verifying user account details to confirm
   *  account validity.
   *
   * @param accountNumber
   * @param bankCode
   */
  verifyBankAccount(
    accountNumber: string,
    bankCode: string,
  ): Promise<VerifyBankAccountResponse>;

  /**
   *  Method for getting a list of banks supported by the
   *  payment provider
   *
   * @param country
   */
  getSupportedBanks(country?: string): Promise<SupportedBanksResponse[]>;

  /**
   * Generate payment link for store orders
   *
   * @param payload
   * @param storeId
   */
  createStoreOrderPaymentLink(
    payload: InitiatePaymentDTO,
    storeId: string,
  ): Promise<CreatePaymentLinkResponse>;

  /**
   *  Method for getting a payment link to enable payment through a
   * providers gateway
   *
   * @param payload
   */
  createTipPaymentLink(
    payload: InitiatePaymentDTO,
    tipLinkId: string,
  ): Promise<CreatePaymentLinkResponse>;

  /**
   * Method for getting a link to enable reoccuring payaments through
   * a provider
   *
   * @param payload
   * @param tipLinkId
   */
  createReocurringTipPaymentLink(
    payload: InitiatePaymentDTO,
    tipLinkId: string,
  ): Promise<CreatePaymentLinkResponse>;

  /**
   * Method for creating a reocurring payment plan
   * @param payload
   */
  createPaymentPlan(payload: IPaymentPlan): Promise<CreatePaymentPlanResponse>;

  /**
   * Verifies a transaction against payment provider system
   *
   * @param transactionReference
   */
  verifyTransaction(
    transactionReference: string,
  ): Promise<IPaymentProviderVerifiedTransactionPayload>;

  /**
   * Initate transfer
   *
   * @param data
   */
  initiateTransfer(
    data: IInitiateTransfer,
  ): Promise<InitiateWithdrawalResponse>;
}

export interface IInitiateTransfer {
  amount: number;
  reference: string;
  currencyCode: string;
  accountBankCode: string;
  accountNumber: string;
  narration: string;
  user: {
    [x: string]: string;
    username: string;
    walletId: string;
  };
}

export interface IPaymentProviderConfiguration {
  url: string;
  secretKey: string;
  webhookSecretHash: string;
}

// TODO: add more optional fields with time
export interface PaymentMetaData {
  [x: string]: string;
  transaction_type: string;
  creathor_username: string;
}

export interface Customer {
  name: string;
  email: string;
  phonenumber?: string;
  payment_description?: string;
}
