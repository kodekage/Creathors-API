import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiExtraModels, ApiTags } from '@nestjs/swagger';
import { Constants } from 'src/lib/constants';
import { CustomOpenApiSuccessResponse } from 'src/lib/decorators/customOpenApiSuccessResponse.decorator';
import { RequestUser } from 'src/lib/decorators/requestUser.docorator';
import { ResponseMessage } from 'src/lib/decorators/responseMessage.decorator';
import { ApiResponseInterceptor } from 'src/lib/interceptors/response.interceptor';
import { GetWalletResponse } from 'src/lib/responses/wallet.response';
import { AccessTokenAuthGuard } from 'src/modules/auth/guards/accessToken.guard';
import { DecodedJwt } from 'src/types/auth';
import { WalletsService } from './wallets.service';

@Controller('wallets')
@ApiTags('Wallets')
@ApiExtraModels(GetWalletResponse)
@UseInterceptors(ApiResponseInterceptor)
export class WalletsController {
  constructor(private walletsService: WalletsService) {}

  @Get('')
  @ResponseMessage(Constants.GetUserWalletsMessage)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(GetWalletResponse, HttpStatus.OK, true)
  public getUserWallets(
    @RequestUser() user: DecodedJwt,
  ): Promise<GetWalletResponse[]> {
    return this.walletsService.getWallets(user.sub);
  }
}
