import {
  SupportedBanksResponse,
  VerifyBankAccountResponse,
} from 'src/lib/responses/paymentProviders.response';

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
}

export interface IFlutterwaveConfiguration {
  url: string;
  secretKey: string;
}

export interface IFlutterwaveBank {
  id: number;
  code: string;
  name: string;
}
