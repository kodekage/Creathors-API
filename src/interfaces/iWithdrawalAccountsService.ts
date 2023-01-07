import { WithdrawalAccountDto } from 'src/dtos/account.dto';
import { VerifyBankAccountResponse } from 'src/dtos/responses/paymentProviders.response';
import { WithdrawalAccountResponse } from 'src/dtos/responses/withdrawalAccount.response';

export interface IWithdrawalAccountsService {
  /**
   * Adds new withdrwal account for user
   *
   * @param userId
   * @param body
   */
  addWithdrawalAccount(
    userId: string,
    body: WithdrawalAccountDto,
  ): Promise<WithdrawalAccountResponse>;

  /**
   * Get all withdrawal accounts for user
   *
   * @param userId
   */
  getWithdrawalAccounts(userId: string): Promise<WithdrawalAccountResponse[]>;

  /**
   * Removes withdrawal account
   *
   * @param accountId
   */
  removeWithdrawalAccount(
    accountId: string,
  ): Promise<WithdrawalAccountResponse>;

  /**
   *  Method for verifying user account details to confirm
   *  account validity.
   *
   * @param accountNumber
   * @param bankCode
   */
  verifyWithdrawalAccount(
    accountNumber: string,
    bankCode: string,
  ): Promise<VerifyBankAccountResponse>;
}
