import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiExtraModels, ApiTags } from '@nestjs/swagger';
import { WalletTransactionsFilterDto } from 'src/dtos/wallets.dto';
import { Constants } from 'src/lib/constants';
import { CustomOpenApiSuccessResponse } from 'src/lib/decorators/customOpenApiSuccessResponse.decorator';
import { CustomPaginationOpenApiSuccessResponse } from 'src/lib/decorators/customPaginationOpenApiSuccessResponse.decorator';
import { RequestUser } from 'src/lib/decorators/requestUser.docorator';
import { ResponseMessage } from 'src/lib/decorators/responseMessage.decorator';
import { PaginationApiResponseInterceptor } from 'src/lib/interceptors/paginationResponse.interceptor';
import { ApiResponseInterceptor } from 'src/lib/interceptors/response.interceptor';
import { PaginationResponse } from 'src/dtos/responses/pagination.response';
import {
  GetWalletResponse,
  WalletTransaction,
} from 'src/dtos/responses/wallet.response';
import { AccessTokenAuthGuard } from 'src/modules/auth/guards/accessToken.guard';
import { DecodedJwt } from 'src/types/auth';
import { WalletsService } from './wallets.service';

@Controller('wallets')
@ApiTags('Wallets')
@ApiExtraModels(GetWalletResponse, WalletTransaction)
export class WalletsController {
  constructor(private walletsService: WalletsService) {}

  @Get('')
  @ResponseMessage(Constants.GetUserWalletsMessage)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(ApiResponseInterceptor)
  @CustomOpenApiSuccessResponse(GetWalletResponse, HttpStatus.OK, true)
  public getUserWallets(
    @RequestUser() user: DecodedJwt,
  ): Promise<GetWalletResponse[]> {
    return this.walletsService.getWallets(user.sub);
  }

  @Get('transactions')
  @ResponseMessage(Constants.WalletTransactions)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(PaginationApiResponseInterceptor)
  @CustomPaginationOpenApiSuccessResponse(WalletTransaction)
  public getUserWalletTransactions(
    @RequestUser() user: DecodedJwt,
    @Query() filter: WalletTransactionsFilterDto,
  ): Promise<PaginationResponse<WalletTransaction[]>> {
    return this.walletsService.getWalletsTransactions(user.sub, filter);
  }
}
