import { CreateStoreDto, StoresFilterDto } from 'src/dtos/stores.dto';
import { PaginationResponse } from 'src/lib/responses/pagination.response';
import {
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
}
