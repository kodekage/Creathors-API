import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiExtraModels, ApiConsumes } from '@nestjs/swagger';
import {
  CreateStoreDto,
  CreateStoreProductDto,
  CreateStoreProductParamDto,
  StoreProductIdDto,
  StoreProductsFilterDto,
  StoresFilterDto,
  ToggleStoreProductVisibilityDto,
} from 'src/dtos/stores.dto';
import { Constants } from 'src/lib/constants';
import { CustomOpenApiSuccessResponse } from 'src/lib/decorators/customOpenApiSuccessResponse.decorator';
import { CustomPaginationOpenApiSuccessResponse } from 'src/lib/decorators/customPaginationOpenApiSuccessResponse.decorator';
import { RequestUser } from 'src/lib/decorators/requestUser.docorator';
import { ResponseMessage } from 'src/lib/decorators/responseMessage.decorator';
import { PaginationApiResponseInterceptor } from 'src/lib/interceptors/paginationResponse.interceptor';
import { ApiResponseInterceptor } from 'src/lib/interceptors/response.interceptor';
import { PaginationResponse } from 'src/lib/responses/pagination.response';
import {
  CreateStoreProductResponse,
  CreateStoreResponse,
  GetStoresResponse,
  StoreDetailResponse,
  StoreProduct,
  StoreProductDetails,
} from 'src/lib/responses/stores.response';
import { DecodedJwt } from 'src/types/auth';
import { AccessTokenAuthGuard } from '../auth/guards/accessToken.guard';
import { StoresService } from './stores.service';

@Controller('stores')
@ApiTags('Stores')
@ApiExtraModels(
  CreateStoreResponse,
  GetStoresResponse,
  CreateStoreProductResponse,
  StoreProduct,
  StoreDetailResponse,
  StoreProductDetails,
)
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
  public getUserStores(
    @RequestUser() user: DecodedJwt,
    @Query() filter: StoresFilterDto,
  ): Promise<PaginationResponse<GetStoresResponse[]>> {
    return this.storesService.getStores(user.sub, filter);
  }

  @Get(':storeId')
  @ResponseMessage(Constants.GetUserStoresMessage)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(StoreDetailResponse, HttpStatus.OK)
  @UseInterceptors(ApiResponseInterceptor)
  public getUserStoreDetails(
    @RequestUser() user: DecodedJwt,
    @Param() param: CreateStoreProductParamDto,
  ): Promise<StoreDetailResponse> {
    return this.storesService.getStoreDetail(param.storeId, user.sub);
  }

  @ApiConsumes('multipart/form-data')
  @Post(':storeId/products')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'productImages', maxCount: 5 },
      { name: 'productFiles', maxCount: 10 },
    ]),
  )
  @ResponseMessage(Constants.CreateStoreProductMessage)
  @HttpCode(HttpStatus.CREATED)
  @CustomOpenApiSuccessResponse(CreateStoreProductResponse, HttpStatus.CREATED)
  @UseInterceptors(ApiResponseInterceptor)
  public createUserStoreProducts(
    @Param() param: CreateStoreProductParamDto,
    @Body()
    body: CreateStoreProductDto,
    @UploadedFiles()
    files: {
      productImages?: Express.Multer.File[];
      productFiles?: Express.Multer.File[];
    },
  ): Promise<CreateStoreProductResponse> {
    return this.storesService.createStoreProduct(param.storeId, {
      ...body,
      ...files,
    });
  }

  @Get(':storeId/products')
  @ResponseMessage(Constants.GetStoreProductsMessage)
  @HttpCode(HttpStatus.OK)
  @CustomPaginationOpenApiSuccessResponse(StoreProduct)
  @UseInterceptors(PaginationApiResponseInterceptor)
  public getUserStoreProducts(
    @Param() params: CreateStoreProductParamDto,
    @Query() filter: StoreProductsFilterDto,
  ): Promise<PaginationResponse<StoreProduct[]>> {
    return this.storesService.getStoreProducts(params.storeId, filter);
  }

  @Get(':storeId/products/:productId')
  @ResponseMessage(Constants.GetStoreProductDetailMessage)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(StoreProductDetails)
  @UseInterceptors(ApiResponseInterceptor)
  public getUserStoreProductDetail(
    @Param() params: StoreProductIdDto,
  ): Promise<StoreProductDetails> {
    return this.storesService.getProductDetail(params.productId);
  }

  @Put(':storeId/products/:productId')
  @ResponseMessage(Constants.EditStoreProductMessage)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse()
  @UseInterceptors(ApiResponseInterceptor)
  public editUserStoreProductDetail(
    @Param() params: StoreProductIdDto,
    @Body() body: CreateStoreProductDto,
  ): Promise<StoreProductDetails> {
    return this.storesService.editStoreProductDetails(params.productId, body);
  }

  @Patch(':storeId/products')
  @ResponseMessage(Constants.ToggleStoreProductMessage)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse()
  @UseInterceptors(ApiResponseInterceptor)
  public toogleUserStoreProductVisibility(
    @Body() body: ToggleStoreProductVisibilityDto,
    @Query() query: StoreProductIdDto,
  ): Promise<null> {
    return this.storesService.toogleStoreProductVisibility(
      body.display,
      query.productId,
    );
  }

  @Delete(':storeId/products')
  @ResponseMessage(Constants.DeleteStoreProductMessage)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse()
  @UseInterceptors(ApiResponseInterceptor)
  public deleteUserStoreProduct(
    @Query() query: StoreProductIdDto,
  ): Promise<null> {
    return this.storesService.deleteStoreProduct(query.productId);
  }
}
