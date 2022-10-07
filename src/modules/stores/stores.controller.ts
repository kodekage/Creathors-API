import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiTags, ApiExtraModels } from '@nestjs/swagger';
import { CreateStoreDto, StoresFilterDto } from 'src/dtos/stores.dto';
import { Constants } from 'src/lib/constants';
import { CustomOpenApiSuccessResponse } from 'src/lib/decorators/customOpenApiSuccessResponse.decorator';
import { CustomPaginationOpenApiSuccessResponse } from 'src/lib/decorators/customPaginationOpenApiSuccessResponse.decorator';
import { RequestUser } from 'src/lib/decorators/requestUser.docorator';
import { ResponseMessage } from 'src/lib/decorators/responseMessage.decorator';
import { PaginationApiResponseInterceptor } from 'src/lib/interceptors/paginationResponse.interceptor';
import { ApiResponseInterceptor } from 'src/lib/interceptors/response.interceptor';
import { PaginationResponse } from 'src/lib/responses/pagination.response';
import {
  CreateStoreResponse,
  GetStoresResponse,
} from 'src/lib/responses/stores.response';
import { DecodedJwt } from 'src/types/auth';
import { AccessTokenAuthGuard } from '../auth/guards/accessToken.guard';
import { StoresService } from './stores.service';

@Controller('stores')
@ApiTags('Stores')
@ApiExtraModels(CreateStoreResponse, GetStoresResponse)
@UseGuards(AccessTokenAuthGuard)
@Controller('stores')
export class StoresController {
  constructor(private storesService: StoresService) {}

  @Post()
  @ResponseMessage(Constants.CreateStoreMessage)
  @HttpCode(HttpStatus.CREATED)
  @CustomOpenApiSuccessResponse(CreateStoreResponse, HttpStatus.CREATED)
  @UseInterceptors(ApiResponseInterceptor)
  public createUserStore(
    @RequestUser() user: DecodedJwt,
    @Body() body: CreateStoreDto,
  ): Promise<CreateStoreResponse> {
    return this.storesService.createStore(user.sub, body);
  }

  @Get()
  @ResponseMessage(Constants.GetUserStoresMessage)
  @HttpCode(HttpStatus.OK)
  @CustomPaginationOpenApiSuccessResponse(GetStoresResponse)
  @UseInterceptors(PaginationApiResponseInterceptor)
  public getUserTipLinks(
    @RequestUser() user: DecodedJwt,
    @Query() filter: StoresFilterDto,
  ): Promise<PaginationResponse<GetStoresResponse[]>> {
    return this.storesService.getStores(user.sub, filter);
  }
}
