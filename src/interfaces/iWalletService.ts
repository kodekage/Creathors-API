import { WalletTransactionsFilterDto } from 'src/dtos/wallets.dto';
import { PaginationResponse } from 'src/lib/responses/pagination.response';
import {
  GetWalletResponse,
  WalletTransaction,
} from 'src/lib/responses/wallet.response';

export interface IWalletService {
  getWallets(userId: string): Promise<GetWalletResponse[]>;

  getWalletsTransactions(
    userId: string,
    filter?: WalletTransactionsFilterDto,
  ): Promise<PaginationResponse<WalletTransaction[]>>;
}
