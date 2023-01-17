import { StoreOrderDto } from 'src/dtos/orders.dto';
import {
  GetStoreOrderDetailResponse,
  SaveOrderDetailsResponse,
} from 'src/dtos/responses/orders.response';

export interface IOrdersService {
  saveOrderDetails(order: StoreOrderDto): Promise<SaveOrderDetailsResponse>;
  getOrderDetails(orderId: string): Promise<GetStoreOrderDetailResponse>;
}
