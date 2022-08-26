import { WithdrawalAccountDto } from 'src/dtos/account.dto';
import { WithdrawalAccountResponse } from 'src/lib/responses/withdrawalAccount.response';
import { DecodedJwt } from 'src/types/auth';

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
  removeWithdrawalAccount(accountId: string): Promise<WithdrawalAccountResponse>;
}
