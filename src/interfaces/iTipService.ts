import {
  CreateTipLinkDto,
  EditTipLinkDto,
  TipLinksFilterDto,
} from 'src/dtos/tips.dto';
import { PaginationResponse } from 'src/dtos/responses/pagination.response';
import {
  CreateTipLinkResponse,
  TipLink,
  TipLinkDetailsResponse,
  TipLinkPreview,
  TipLinkTransaction,
  VerifiyTipLinkResponse,
} from 'src/dtos/responses/tips.response';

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

  /**
   * Returns a specific link detail
   *
   * @param linkId
   */
  getTipLinkDetail(linkId: string): Promise<TipLinkDetailsResponse>;

  /**
   * Returns a list of all user tip links
   *
   * @param userId
   */
  getTipLinks(
    userId: string,
    filter?: TipLinksFilterDto,
  ): Promise<PaginationResponse<TipLink[]>>;

  /**
   * Returns list of tip link transaction
   * @param linkId
   */
  getTipLinkTransactions(
    linkId: string,
  ): Promise<PaginationResponse<TipLinkTransaction[]>>;

  /**
   * Returns creathor tip link details for preview
   *
   * @param linkId
   */
  getTipLinkPreview(linkId: string): Promise<TipLinkPreview>;

  /**
   * Returns creathor tip link details for customers
   *
   * @param userName
   * @param linkSlug
   */
  verifyTipLink(
    userName: string,
    linkSlug: string,
  ): Promise<VerifiyTipLinkResponse>;
}
