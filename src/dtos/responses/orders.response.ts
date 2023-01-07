import { OrderStatus } from '@prisma/client';

export class SaveOrderDetailsResponse {
  public readonly storeId: string;
  public readonly creathorUserName: string;
  public readonly currency: string;
  public readonly orderTotalAmout: number;
  public readonly storeOrderId: string;
}

export class GetStoreOrdersResponse {
  public readonly id: string;
  public readonly productName: string;
  public readonly customerName: string;
  public readonly orderReference: string;
  public readonly orderStatus: OrderStatus;
  public readonly orderDate: Date;
  public readonly totalOrderAmount: number;
}
