import { InitiatePaymentDTO } from 'src/dtos/remittance.dto';
import {
  CreatePaymentLinkResponse,
  CreatePaymentPlanResponse,
  SupportedBanksResponse,
  VerifyBankAccountResponse,
} from 'src/lib/responses/paymentProviders.response';
import { IFlutterwavePaymentPlan } from './iFlutterwave';
import {
  IPaymentProviderVerifiedTransactionPayload,
  IVerifiedTransactionPayload,
} from './iWebhookHandler';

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
  createPaymentPlan(
    payload: IFlutterwavePaymentPlan,
  ): Promise<CreatePaymentPlanResponse>;

  /**
   * Verifies a transaction against fluuterwave system
   *
   * @param transactionReference
   */
  verifyTransaction(
    transactionReference: string,
  ): Promise<IPaymentProviderVerifiedTransactionPayload>;
}
