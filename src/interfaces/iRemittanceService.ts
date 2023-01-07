import { StoreOrderDto } from 'src/dtos/orders.dto';
import {
  CreateTipRemittanceLinkDto,
  InitiateWithdrawalDto,
} from 'src/dtos/remittance.dto';
import {
  CreatePaymentLinkResponse,
  InitiateWithdrawalResponse,
} from 'src/dtos/responses/paymentProviders.response';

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
   * @param userId
   */
  initiateUserWithdrawal(
    data: InitiateWithdrawalDto,
    userId: string,
  ): Promise<InitiateWithdrawalResponse>;

  /**
   * Generate payment link for store order
   *
   * @param data
   */
  generateStoreOrderPaymentLink(
    data: StoreOrderDto,
  ): Promise<CreatePaymentLinkResponse>;
}

export interface IPendingTipMetaData {
  userId: string;
  amount: number;
  walletId: string;
}
