import {
  CustomerDetailResponse,
  GetCustomersResponse,
} from '../dtos/responses/customers.response';
import { GetCustomersFilterDto } from '../dtos/customer.dto';
import { PaginationResponse } from '../dtos/responses/pagination.response';

export interface ICustomersService {
  getUserCustomers(
    userId: string,
    filter?: GetCustomersFilterDto,
  ): Promise<PaginationResponse<GetCustomersResponse[]>>;

  getUserCustomerDetail(customerId: string): Promise<CustomerDetailResponse>;
}
