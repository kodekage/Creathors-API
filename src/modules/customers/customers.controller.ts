import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { CustomersService } from './customers.service';
import { ApiExtraModels, ApiTags } from '@nestjs/swagger';
import { ApiResponseInterceptor } from '../../lib/interceptors/response.interceptor';
import { GetCustomersResponse } from '../../dtos/responses/customers.response';
import { ResponseMessage } from '../../lib/decorators/responseMessage.decorator';
import { Constants } from '../../lib/constants';
import { AccessTokenAuthGuard } from '../auth/guards/accessToken.guard';
import { CustomOpenApiSuccessResponse } from '../../lib/decorators/customOpenApiSuccessResponse.decorator';
import { RequestUser } from '../../lib/decorators/requestUser.docorator';
import { DecodedJwt } from '../../types/auth';
import { GetCustomersFilterDto } from '../../dtos/customer.dto';
import { PaginationResponse } from '../../dtos/responses/pagination.response';
import { CustomPaginationOpenApiSuccessResponse } from '../../lib/decorators/customPaginationOpenApiSuccessResponse.decorator';
import { PaginationApiResponseInterceptor } from '../../lib/interceptors/paginationResponse.interceptor';

@Controller('customers')
@ApiTags('Customers')
@ApiExtraModels(GetCustomersResponse)
export class CustomersController {
  constructor(private customerService: CustomersService) {}

  @Get('')
  @ResponseMessage(Constants.UserInfoMessage)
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
}
