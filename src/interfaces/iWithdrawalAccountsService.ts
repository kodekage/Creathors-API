import { WithdrawalAccountDto } from 'src/dtos/account.dto';
import { WithdrawalAccountResponse } from 'src/lib/responses/withdrawalAccount.response';
import { DecodedJwt } from 'src/types/auth';

export interface IWithdrawalAccountsService {
  addWithdrawalAccount(
    userId: string,
    body: WithdrawalAccountDto,
  ): Promise<WithdrawalAccountResponse>;

  getWithdrawalAccounts(userId: string): Promise<WithdrawalAccountResponse[]>;
}
