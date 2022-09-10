import { CreateTipRemittanceLinkDto } from 'src/dtos/remittance.dto';
import { CreatePaymentLinkResponse } from 'src/lib/responses/paymentProviders.response';

export interface IRemittanceService {
  /**
   *  Generate payment link for tipping a creathor
   *
   * @param payload
   */
  generateTipPaymentLink(
    payload: CreateTipRemittanceLinkDto,
  ): Promise<CreatePaymentLinkResponse>;
}
