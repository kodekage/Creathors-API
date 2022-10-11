import {
  CreateStoreDto,
  CreateStoreProductDto,
  StoresFilterDto,
} from 'src/dtos/stores.dto';
import { PaginationResponse } from 'src/lib/responses/pagination.response';
import {
  CreateStoreProductResponse,
  CreateStoreResponse,
  GetStoresResponse,
} from 'src/lib/responses/stores.response';

export interface IStoresService {
  /**
   *
   * @param userId
   * @param data
   */
  createStore(
    userId: string,
    data: CreateStoreDto,
  ): Promise<CreateStoreResponse>;

  /**
   *
   * @param userId
   */
  getStores(
    userId: string,
    filter: StoresFilterDto,
  ): Promise<PaginationResponse<GetStoresResponse[]>>;

  /**
   *
   * @param storeId
   * @param data
   */
  createStoreProduct(
    storeId: string,
    data: CreateStoreProductDto & {
      productImages?: Express.Multer.File[];
      productFiles?: Express.Multer.File[];
    },
  ): Promise<CreateStoreProductResponse>;
}
