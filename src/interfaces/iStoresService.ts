import {
  CreateStoreDto,
  CreateStoreProductDto,
  StoreOrdersFilterDto,
  StoreProductsFilterDto,
  StoresFilterDto,
} from 'src/dtos/stores.dto';
import { PaginationResponse } from 'src/dtos/responses/pagination.response';
import {
  CreateStoreProductResponse,
  CreateStoreResponse,
  GetStoresResponse,
  StoreDetailResponse,
  StoreProduct,
} from 'src/dtos/responses/stores.response';
import { GetStoreOrdersResponse } from 'src/dtos/responses/orders.response';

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
   * @param storeId
   * @param data
   */
  editStore(
    storeId: string,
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

  /**
   *
   * @param storeId
   * @param filter
   */
  getStoreProducts(
    storeId: string,
    filter?: StoreProductsFilterDto,
  ): Promise<PaginationResponse<StoreProduct[]>>;

  /**
   *
   * @param storeId
   */
  getStoreDetail(storeId: string, userId: string): Promise<StoreDetailResponse>;

  /**
   *
   * @param data
   * @param productId
   */
  toogleStoreProductVisibility(data: boolean, productId: string): Promise<null>;

  /**
   *
   * @param productId
   */
  deleteStoreProduct(productId: string): Promise<null>;

  getStoreOrders(
    storeId: string,
    filter: StoreOrdersFilterDto,
  ): Promise<PaginationResponse<GetStoreOrdersResponse[]>>;
}
