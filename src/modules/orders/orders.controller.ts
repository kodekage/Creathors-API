import { Controller, UseInterceptors } from '@nestjs/common';
import { ApiTags, ApiExtraModels } from '@nestjs/swagger';
import { StoreOrderDto } from 'src/dtos/orders.dto';
import { ApiResponseInterceptor } from 'src/lib/interceptors/response.interceptor';

@Controller('orders')
@ApiTags('Orders')
@ApiExtraModels(StoreOrderDto)
@UseInterceptors(ApiResponseInterceptor)
export class OrdersController {}
