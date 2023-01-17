import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiTags, ApiExtraModels } from '@nestjs/swagger';
import { StoreOrderDto, StoreOrderIdDTO } from 'src/dtos/orders.dto';
import { ApiResponseInterceptor } from 'src/lib/interceptors/response.interceptor';
import { ResponseMessage } from '../../lib/decorators/responseMessage.decorator';
import { Constants } from '../../lib/constants';
import { AccessTokenAuthGuard } from '../auth/guards/accessToken.guard';
import { CustomOpenApiSuccessResponse } from '../../lib/decorators/customOpenApiSuccessResponse.decorator';
import { GetStoreOrderDetailResponse } from '../../dtos/responses/orders.response';
import { OrdersService } from './orders.service';

@Controller('orders')
@ApiTags('Orders')
@ApiExtraModels(StoreOrderDto, GetStoreOrderDetailResponse)
export class OrdersController {
  constructor(private readonly orderService: OrdersService) {}

  @Get(':storeOrderId')
  @ResponseMessage(Constants.StoreOrderDetails)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(GetStoreOrderDetailResponse)
  @UseInterceptors(ApiResponseInterceptor)
  public getOrderDetails(
    @Param() params: StoreOrderIdDTO,
  ): Promise<GetStoreOrderDetailResponse> {
    return this.orderService.getOrderDetails(params.storeOrderId);
  }
}
