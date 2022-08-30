import { CreateTipLinkDto } from 'src/dtos/tips.dto';
import { CreateTipLinkResponse } from 'src/lib/responses/tips.response';

export interface ITipService {
  /**
   *  Creates a tip link
   *
   * @param userId
   * @param data
   */
  createTipLink(
    userId: string,
    data: CreateTipLinkDto,
  ): Promise<CreateTipLinkResponse>;
}
