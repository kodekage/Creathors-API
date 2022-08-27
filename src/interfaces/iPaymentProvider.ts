import { VerifyBankAccountResponse } from 'src/lib/responses/paymentProviders.response';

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
}

export interface IFlutterwaveConfiguration {
  url: string;
  secretKey: string;
}
