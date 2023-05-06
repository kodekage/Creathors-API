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
  StoreOrdersFilterDto,
  StoreProductDetailsDto,
  StoreProductIdDto,
  StoreProductsFilterDto,
  StoresFilterDto,
  StoreUniqueIdParamDto,
  ToggleStoreProductVisibilityDto,
} from 'src/dtos/stores.dto';
import { Constants } from 'src/lib/constants';
import { CustomOpenApiSuccessResponse } from 'src/lib/decorators/customOpenApiSuccessResponse.decorator';
import { CustomPaginationOpenApiSuccessResponse } from 'src/lib/decorators/customPaginationOpenApiSuccessResponse.decorator';
import { RequestUser } from 'src/lib/decorators/requestUser.docorator';
import { ResponseMessage } from 'src/lib/decorators/responseMessage.decorator';
import { PaginationApiResponseInterceptor } from 'src/lib/interceptors/paginationResponse.interceptor';
import { ApiResponseInterceptor } from 'src/lib/interceptors/response.interceptor';
import { PaginationResponse } from 'src/dtos/responses/pagination.response';
import {
  CreateStoreProductResponse,
  CreateStoreResponse,
  GetStoresResponse,
  PublicStoreDetailResponse,
  PublicStoreProductDetails,
  PublicStoreProducts,
  StoreDetailResponse,
  StoreProduct,
  StoreProductDetails,
} from 'src/dtos/responses/stores.response';
import { DecodedJwt } from 'src/types/auth';
import { AccessTokenAuthGuard } from '../auth/guards/accessToken.guard';
import { StoresService } from './stores.service';
import { GetStoreOrdersResponse } from 'src/dtos/responses/orders.response';
import { SkipThrottle } from '@nestjs/throttler';

@SkipThrottle()
@Controller('stores')
@ApiTags('Stores')
@ApiExtraModels(
  CreateStoreResponse,
  GetStoresResponse,
  CreateStoreProductResponse,
  StoreProduct,
  StoreDetailResponse,
  StoreProductDetails,
  PublicStoreDetailResponse,
  PublicStoreProducts,
  GetStoreOrdersResponse,
  PublicStoreProductDetails,
)
@Controller('stores')
export class StoresController {
  constructor(private storesService: StoresService) {}

  @Post()
  @ResponseMessage(Constants.CreateStoreMessage)
  @HttpCode(HttpStatus.CREATED)
  @CustomOpenApiSuccessResponse(CreateStoreResponse, HttpStatus.CREATED)
  @UseInterceptors(ApiResponseInterceptor)
  @UseGuards(AccessTokenAuthGuard)
  public createUserStore(
    @RequestUser() user: DecodedJwt,
    @Body() body: CreateStoreDto,
  ): Promise<CreateStoreResponse> {
    return this.storesService.createStore(user.sub, body);
  }

  @Put(':storeId')
  @ResponseMessage(Constants.EditStoreMessage)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(CreateStoreResponse, HttpStatus.OK)
  @UseInterceptors(ApiResponseInterceptor)
  @UseGuards(AccessTokenAuthGuard)
  public editStoreDetail(
    @Param() param: CreateStoreProductParamDto,
    @Body() body: CreateStoreDto,
  ): Promise<CreateStoreResponse> {
    return this.storesService.editStore(param.storeId, body);
  }

  @Get()
  @ResponseMessage(Constants.GetUserStoresMessage)
  @HttpCode(HttpStatus.OK)
  @CustomPaginationOpenApiSuccessResponse(GetStoresResponse)
  @UseInterceptors(PaginationApiResponseInterceptor)
  @UseGuards(AccessTokenAuthGuard)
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
  @UseGuards(AccessTokenAuthGuard)
  public getUserStoreDetails(
    @RequestUser() user: DecodedJwt,
    @Param() param: CreateStoreProductParamDto,
  ): Promise<StoreDetailResponse> {
    return this.storesService.getStoreDetail(param.storeId, user.sub);
  }

  @Get('p/:uniqueId')
  @ResponseMessage(Constants.GetUserStoresMessage)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(PublicStoreDetailResponse, HttpStatus.OK)
  @UseInterceptors(ApiResponseInterceptor)
  public getPublicStoreDetails(
    @Param() param: StoreUniqueIdParamDto,
  ): Promise<PublicStoreDetailResponse> {
    return this.storesService.getPublicStoreDetail(param.uniqueId);
  }

  @Get('p/:uniqueId/products')
  @ResponseMessage(Constants.GetStoreProductsMessage)
  @HttpCode(HttpStatus.OK)
  @CustomPaginationOpenApiSuccessResponse(PublicStoreProducts)
  @UseInterceptors(PaginationApiResponseInterceptor)
  public getPublicStoreProducts(
    @Param() param: StoreUniqueIdParamDto,
    @Query() filter?: StoreProductsFilterDto,
  ): Promise<PaginationResponse<PublicStoreProducts[]>> {
    return this.storesService.getPublicStoreProducts(param.uniqueId, filter);
  }

  @Get('p/:storeId/products/:productId')
  @ResponseMessage(Constants.GetStoreProductDetailMessage)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(PublicStoreProductDetails)
  @UseInterceptors(ApiResponseInterceptor)
  public getPublicStoreProductDetail(
    @Param() params: StoreProductDetailsDto,
  ): Promise<PublicStoreProductDetails> {
    return this.storesService.getPublicProductDetail(params.productId);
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
  @UseGuards(AccessTokenAuthGuard)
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
  @UseGuards(AccessTokenAuthGuard)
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
  @UseGuards(AccessTokenAuthGuard)
  public getUserStoreProductDetail(
    @Param() params: StoreProductDetailsDto,
  ): Promise<StoreProductDetails> {
    return this.storesService.getProductDetail(
      params.storeId,
      params.productId,
    );
  }

  @Put(':storeId/products/:productId')
  @ResponseMessage(Constants.EditStoreProductMessage)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse()
  @UseInterceptors(ApiResponseInterceptor)
  @UseGuards(AccessTokenAuthGuard)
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
  @UseGuards(AccessTokenAuthGuard)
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
  @UseGuards(AccessTokenAuthGuard)
  public deleteUserStoreProduct(
    @Query() query: StoreProductIdDto,
  ): Promise<null> {
    return this.storesService.deleteStoreProduct(query.productId);
  }

  @Get(':storeId/orders')
  @ResponseMessage(Constants.StoreOrdersMessage)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @CustomPaginationOpenApiSuccessResponse(GetStoreOrdersResponse)
  @UseInterceptors(PaginationApiResponseInterceptor)
  public getUserTipLinks(
    @Param() param: { storeId: string },
    @Query() filter: StoreOrdersFilterDto,
  ): Promise<PaginationResponse<GetStoreOrdersResponse[]>> {
    return this.storesService.getStoreOrders(param.storeId, filter);
  }
}
