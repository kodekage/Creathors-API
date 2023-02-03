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
