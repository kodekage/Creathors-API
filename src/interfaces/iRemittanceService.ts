import {
  CreateTipRemittanceLinkDto,
  InitiateWithdrawalDto,
} from 'src/dtos/remittance.dto';
import {
  CreatePaymentLinkResponse,
  InitiateWithdrawalResponse,
} from 'src/lib/responses/paymentProviders.response';

export interface IRemittanceService {
  /**
   *  Generate payment link for tipping a creathor
   *
   * @param payload
   */
  generateTipPaymentLink(
    payload: CreateTipRemittanceLinkDto,
  ): Promise<CreatePaymentLinkResponse>;

  /**
   *  Inititate withdrawal request for users
   *
   * @param data
   */
  initiateUserWithdrawal(
    data: InitiateWithdrawalDto,
    userId: string,
  ): Promise<InitiateWithdrawalResponse>;
}

export interface IPendingTipMetaData {
  userId: string;
  amount: number;
  walletId: string;
}
