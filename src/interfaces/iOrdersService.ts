import { StoreOrderDto } from 'src/dtos/orders.dto';
import { SaveOrderDetailsResponse } from 'src/dtos/responses/orders.response';

export interface IOrdersService {
  saveOrderDetails(order: StoreOrderDto): Promise<SaveOrderDetailsResponse>;
}
