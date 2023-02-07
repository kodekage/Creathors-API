import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { CustomersService } from './customers.service';
import { ApiExtraModels, ApiTags } from '@nestjs/swagger';
import { ApiResponseInterceptor } from '../../lib/interceptors/response.interceptor';
import {
  CustomerDetailResponse,
  CustomerTransactionsResponse,
  GetCustomersResponse,
} from '../../dtos/responses/customers.response';
import { ResponseMessage } from '../../lib/decorators/responseMessage.decorator';
import { Constants } from '../../lib/constants';
import { AccessTokenAuthGuard } from '../auth/guards/accessToken.guard';
import { CustomOpenApiSuccessResponse } from '../../lib/decorators/customOpenApiSuccessResponse.decorator';
import { RequestUser } from '../../lib/decorators/requestUser.docorator';
import { DecodedJwt } from '../../types/auth';
import {
  CustomerIdDTO,
  CustomerTransactionsFilterDto,
  GetCustomersFilterDto,
} from '../../dtos/customer.dto';
import { PaginationResponse } from '../../dtos/responses/pagination.response';
import { CustomPaginationOpenApiSuccessResponse } from '../../lib/decorators/customPaginationOpenApiSuccessResponse.decorator';
import { PaginationApiResponseInterceptor } from '../../lib/interceptors/paginationResponse.interceptor';
import { SkipThrottle } from '@nestjs/throttler';

@Controller('customers')
@ApiTags('Customers')
@ApiExtraModels(GetCustomersResponse, CustomerDetailResponse)
export class CustomersController {
  constructor(private customerService: CustomersService) {}

  @Get('')
  @ResponseMessage(Constants.GetCustomersMessage)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @CustomPaginationOpenApiSuccessResponse(GetCustomersResponse)
  @UseInterceptors(PaginationApiResponseInterceptor)
  public getUserInformation(
    @RequestUser() user: DecodedJwt,
    @Query() filter: GetCustomersFilterDto,
  ): Promise<PaginationResponse<GetCustomersResponse[]>> {
    return this.customerService.getUserCustomers(user.sub, filter);
  }

  @Get(':customerId')
  @ResponseMessage(Constants.CustomerDetailsMessage)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(CustomerDetailResponse)
  @UseInterceptors(ApiResponseInterceptor)
  public getOrderDetails(
    @Param() params: CustomerIdDTO,
  ): Promise<CustomerDetailResponse> {
    return this.customerService.getUserCustomerDetail(params.customerId);
  }

  @Get(':customerId/transactions')
  @SkipThrottle()
  @ResponseMessage(Constants.CustomerTransactions)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @CustomPaginationOpenApiSuccessResponse(CustomerTransactionsResponse)
  @UseInterceptors(PaginationApiResponseInterceptor)
  public getCustomerTransactions(
    @RequestUser() user: DecodedJwt,
    @Param() params: CustomerIdDTO,
    @Query() filter: CustomerTransactionsFilterDto,
  ): Promise<PaginationResponse<CustomerTransactionsResponse[]>> {
    return this.customerService.getCustomerTransactions(
      params.customerId,
      user.sub,
      filter,
    );
  }
}
