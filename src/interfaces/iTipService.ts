import { CreateTipLinkDto, EditTipLinkDto } from 'src/dtos/tips.dto';
import {
  CreateTipLinkResponse,
  TipLinkDetailsResponse,
} from 'src/lib/responses/tips.response';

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

  /**
   * Edit an existing tip link
   *
   * @param userId
   * @param body
   */
  editTipLink(
    userId: string,
    body: EditTipLinkDto,
  ): Promise<CreateTipLinkResponse>;

  /**
   * Disables an active link
   *
   * @param linkId
   */
  disableTipLink(linkId: string): Promise<void>;

  /**
   * Enables an disabled link
   *
   * @param linkId
   */
  enableTipLink(linkId: string): Promise<void>;

  getTipLinkDetail(linkId: string): Promise<TipLinkDetailsResponse>;
}
