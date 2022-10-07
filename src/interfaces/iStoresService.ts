import { CreateStoreDto } from 'src/dtos/stores.dto';
import { CreateStoreResponse } from 'src/lib/responses/stores.response';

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
}
