import { Payment } from './tips.response';

export class GetCustomersResponse {
  public readonly id: string;
  public readonly name: string;
  public readonly email: string;
  public readonly phone: string;
}

export class CustomerDetailResponse {
  public readonly name: string;
  public readonly email: string;
  public readonly phone: string;
  public readonly totalPurchases: number;
  totalVolume: number;
  public readonly createdAt: string;
}

export class CustomerTransactionsResponse {
  public readonly id: string;
  public readonly reference: string;
  public readonly orderReference: string;
  public readonly payment: Payment;
  public readonly createdAt: string;
}
