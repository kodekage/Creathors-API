import {
  CustomerDetailResponse,
  CustomerTransactionsResponse,
  GetCustomersResponse,
} from '../dtos/responses/customers.response';
import {
  CustomerTransactionsFilterDto,
  GetCustomersFilterDto,
} from '../dtos/customer.dto';
import { PaginationResponse } from '../dtos/responses/pagination.response';

export interface ICustomersService {
  getUserCustomers(
    userId: string,
    filter?: GetCustomersFilterDto,
  ): Promise<PaginationResponse<GetCustomersResponse[]>>;

  getUserCustomerDetail(customerId: string): Promise<CustomerDetailResponse>;

  getCustomerTransactions(
    customerId: string,
    userId: string,
    filter: CustomerTransactionsFilterDto,
  ): Promise<PaginationResponse<CustomerTransactionsResponse[]>>;
}
