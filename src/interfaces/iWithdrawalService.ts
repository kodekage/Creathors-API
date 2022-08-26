import { WithdrawalAccountDto } from 'src/dtos/account.dto';
import { WithdrawalAccountResponse } from 'src/lib/responses/withdrawalAccount.response';
import { DecodedJwt } from 'src/types/auth';

export interface IWithdrawalService {
  addWithdrawalAccount(
    userId: string,
    body: WithdrawalAccountDto,
  ): Promise<WithdrawalAccountResponse>;
}
