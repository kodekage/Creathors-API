import { StoreOrderDto } from 'src/dtos/orders.dto';

export interface IOrdersService {
  processStoreOrder(order: StoreOrderDto): Promise<any>;
}
