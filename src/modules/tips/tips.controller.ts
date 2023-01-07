import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiExtraModels, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import {
  CreateTipLinkDto,
  EditTipLinkDto,
  TipLinkIdDto,
  TipLinksFilterDto,
  TipLinkTransactionsFilterDto,
  VerifyTipLinkDto,
} from 'src/dtos/tips.dto';
import { Constants } from 'src/lib/constants';
import { CustomOpenApiSuccessResponse } from 'src/lib/decorators/customOpenApiSuccessResponse.decorator';
import { CustomPaginationOpenApiSuccessResponse } from 'src/lib/decorators/customPaginationOpenApiSuccessResponse.decorator';
import { RequestUser } from 'src/lib/decorators/requestUser.docorator';
import { ResponseMessage } from 'src/lib/decorators/responseMessage.decorator';
import { PaginationApiResponseInterceptor } from 'src/lib/interceptors/paginationResponse.interceptor';
import { ApiResponseInterceptor } from 'src/lib/interceptors/response.interceptor';
import { PaginationResponse } from 'src/dtos/responses/pagination.response';
import {
  CreateTipLinkResponse,
  PublicTipLinkTransaction,
  TipLink,
  TipLinkDetailsResponse,
  TipLinkPreview,
  TipLinkTransaction,
  VerifiyTipLinkResponse,
} from 'src/dtos/responses/tips.response';
import { DecodedJwt } from 'src/types/auth';
import { AccessTokenAuthGuard } from '../auth/guards/accessToken.guard';
import { TipsService } from './tips.service';

@Controller('tips')
@ApiTags('Tips')
@ApiExtraModels(
  CreateTipLinkResponse,
  TipLinkDetailsResponse,
  TipLink,
  TipLinkTransaction,
  TipLinkPreview,
  VerifiyTipLinkResponse,
  PublicTipLinkTransaction,
)
export class TipsController {
  constructor(private readonly tipsService: TipsService) {}

  @Post()
  @ResponseMessage(Constants.CreateTipLinkMessage)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @CustomOpenApiSuccessResponse(CreateTipLinkResponse, HttpStatus.CREATED)
  @UseInterceptors(ApiResponseInterceptor)
  public createUserTipLink(
    @RequestUser() user: DecodedJwt,
    @Body() body: CreateTipLinkDto,
  ): Promise<CreateTipLinkResponse> {
    return this.tipsService.createTipLink(user.sub, body);
  }

  @Get('')
  @ResponseMessage(Constants.TipLinksMessage)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @CustomPaginationOpenApiSuccessResponse(TipLink)
  @UseInterceptors(PaginationApiResponseInterceptor)
  public getUserTipLinks(
    @RequestUser() user: DecodedJwt,
    @Query() filter: TipLinksFilterDto,
  ): Promise<PaginationResponse<TipLink[]>> {
    return this.tipsService.getTipLinks(user.sub, filter);
  }

  @Get(':id')
  @ResponseMessage(Constants.TipLinkDetailsMessage)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(TipLinkDetailsResponse)
  @UseInterceptors(ApiResponseInterceptor)
  public getUserTipLinkDetail(
    @Param() params: TipLinkIdDto,
  ): Promise<TipLinkDetailsResponse> {
    return this.tipsService.getTipLinkDetail(params.id);
  }

  @Get(':id/transactions')
  @SkipThrottle()
  @ResponseMessage(Constants.TipLinkTransactionsMessage)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @CustomPaginationOpenApiSuccessResponse(TipLinkTransaction)
  @UseInterceptors(PaginationApiResponseInterceptor)
  public getTipLinkTransactions(
    @Param() params: TipLinkIdDto,
    @Query() filter: TipLinkTransactionsFilterDto,
  ): Promise<PaginationResponse<TipLinkTransaction[]>> {
    return this.tipsService.getTipLinkTransactions(params.id, filter);
  }

  @Get(':id/public-transactions')
  @SkipThrottle()
  @ResponseMessage(Constants.TipLinkTransactionsMessage)
  @HttpCode(HttpStatus.OK)
  @CustomPaginationOpenApiSuccessResponse(TipLinkTransaction)
  @UseInterceptors(PaginationApiResponseInterceptor)
  public getPublicTipLinkTransactions(
    @Param() params: TipLinkIdDto,
    @Query() filter: TipLinkTransactionsFilterDto,
  ): Promise<PaginationResponse<PublicTipLinkTransaction[]>> {
    return this.tipsService.getPublicTipLinkTransactions(params.id, filter);
  }

  @Get(':id/preview')
  @ResponseMessage(Constants.TipLinkPreviewMessage)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(TipLinkPreview)
  @UseInterceptors(ApiResponseInterceptor)
  public getUserTipLinkPreview(
    @Param() params: TipLinkIdDto,
  ): Promise<TipLinkPreview> {
    return this.tipsService.getTipLinkPreview(params.id);
  }

  @Post('verify')
  @ResponseMessage(Constants.VerifyTipLinkMessage)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(VerifiyTipLinkResponse)
  @UseInterceptors(ApiResponseInterceptor)
  public verifyUserTipLink(
    @Body() body: VerifyTipLinkDto,
  ): Promise<VerifiyTipLinkResponse> {
    return this.tipsService.verifyTipLink(body.userName, body.linkSlug);
  }

  @Put(':id')
  @ResponseMessage(Constants.EditTipLinkMessage)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(CreateTipLinkResponse)
  @UseInterceptors(ApiResponseInterceptor)
  public editUserTipLink(
    @RequestUser() user: DecodedJwt,
    @Param() params: TipLinkIdDto,
    @Body() body: CreateTipLinkDto,
  ): Promise<CreateTipLinkResponse> {
    const data: EditTipLinkDto = {
      id: params.id,
      ...body,
    };
    return this.tipsService.editTipLink(user.sub, data);
  }

  @Patch(':id/disable')
  @ResponseMessage(Constants.DisableTipLinkMessage)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse()
  @UseInterceptors(ApiResponseInterceptor)
  public disableUserTipLink(@Param() params: TipLinkIdDto): Promise<void> {
    return this.tipsService.disableTipLink(params.id);
  }

  @Patch(':id/enable')
  @ResponseMessage(Constants.EnableTipLinkMessage)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse()
  @UseInterceptors(ApiResponseInterceptor)
  public enableUserTipLink(@Param() params: TipLinkIdDto): Promise<void> {
    return this.tipsService.enableTipLink(params.id);
  }
}
