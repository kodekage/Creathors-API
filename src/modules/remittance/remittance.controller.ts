import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiExtraModels, ApiTags } from '@nestjs/swagger';
import { StoreOrderDto } from 'src/dtos/orders.dto';
import {
  CreateTipRemittanceLinkDto,
  InitiateWithdrawalDto,
} from 'src/dtos/remittance.dto';
import { Constants } from 'src/lib/constants';
import { CustomOpenApiSuccessResponse } from 'src/lib/decorators/customOpenApiSuccessResponse.decorator';
import { RequestUser } from 'src/lib/decorators/requestUser.docorator';
import { ResponseMessage } from 'src/lib/decorators/responseMessage.decorator';
import { ApiResponseInterceptor } from 'src/lib/interceptors/response.interceptor';
import {
  CreatePaymentLinkResponse,
  InitiateWithdrawalResponse,
} from 'src/dtos/responses/paymentProviders.response';
import { DecodedJwt } from 'src/types/auth';
import { AccessTokenAuthGuard } from '../auth/guards/accessToken.guard';
import { RemittanceService } from './remittance.service';

@Controller('remittance')
@ApiTags('Remittance')
@ApiExtraModels(CreatePaymentLinkResponse, InitiateWithdrawalResponse)
@UseInterceptors(ApiResponseInterceptor)
export class RemittanceController {
  constructor(private readonly remittanceService: RemittanceService) {}

  @Post('payment-links/tips')
  @ResponseMessage(Constants.GetTipPaymentLinkMessage)
  @HttpCode(HttpStatus.CREATED)
  @CustomOpenApiSuccessResponse(CreatePaymentLinkResponse, HttpStatus.CREATED)
  public getTipPaymentLink(
    @Body() body: CreateTipRemittanceLinkDto,
  ): Promise<CreatePaymentLinkResponse> {
    return this.remittanceService.generateTipPaymentLink(body);
  }

  @Post('payment-links/store-orders')
  @ResponseMessage(Constants.GetStoreOrderPaymentLinkMessage)
  @HttpCode(HttpStatus.CREATED)
  @CustomOpenApiSuccessResponse(CreatePaymentLinkResponse, HttpStatus.CREATED)
  public getStoreOrderPaymentLink(
    @Body() body: StoreOrderDto,
  ): Promise<CreatePaymentLinkResponse> {
    return this.remittanceService.generateStoreOrderPaymentLink(body);
  }

  @Post('withdrawals')
  @ResponseMessage(Constants.SuccessfulWithdrawalMessages)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(InitiateWithdrawalResponse, HttpStatus.OK)
  @UseGuards(AccessTokenAuthGuard)
  public initiateUserWithdrawal(
    @Body() body: InitiateWithdrawalDto,
    @RequestUser() user: DecodedJwt,
  ): Promise<InitiateWithdrawalResponse> {
    return this.remittanceService.initiateUserWithdrawal(body, user.sub);
  }
}
