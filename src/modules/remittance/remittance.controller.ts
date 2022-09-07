import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseInterceptors,
} from '@nestjs/common';
import { ApiExtraModels, ApiTags } from '@nestjs/swagger';
import { CreateTipRemittanceLinkDto } from 'src/dtos/remittance.dto';
import { Constants } from 'src/lib/constants';
import { CustomOpenApiSuccessResponse } from 'src/lib/decorators/customOpenApiSuccessResponse.decorator';
import { ResponseMessage } from 'src/lib/decorators/responseMessage.decorator';
import { ApiResponseInterceptor } from 'src/lib/interceptors/response.interceptor';
import { CreatePaymentLinkResponse } from 'src/lib/responses/paymentProviders.response';
import { RemittanceService } from './remittance.service';

@Controller('remittance')
@ApiTags('Remittance')
@ApiExtraModels(CreatePaymentLinkResponse)
export class RemittanceController {
  constructor(private readonly remittanceService: RemittanceService) {}

  @Post('payment-links/tips')
  @ResponseMessage(Constants.GetTipPaymentLinkMessage)
  @HttpCode(HttpStatus.CREATED)
  @CustomOpenApiSuccessResponse(CreatePaymentLinkResponse, HttpStatus.CREATED)
  @UseInterceptors(ApiResponseInterceptor)
  public getTipPaymentLink(
    @Body() body: CreateTipRemittanceLinkDto,
  ): Promise<CreatePaymentLinkResponse> {
    return this.remittanceService.generateTipPaymentLink(body);
  }
}
