import { GetWalletResponse } from 'src/lib/responses/wallet.response';

export interface IWalletService {
  getWallets(userId: string): Promise<GetWalletResponse[]>;
}
