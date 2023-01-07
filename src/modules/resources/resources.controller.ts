import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  UseInterceptors,
} from '@nestjs/common';
import { ApiExtraModels, ApiTags } from '@nestjs/swagger';
import { SupportedBanksCountry } from 'src/dtos/resources.dto';
import { Constants } from 'src/lib/constants';
import { CustomOpenApiSuccessResponse } from 'src/lib/decorators/customOpenApiSuccessResponse.decorator';
import { ResponseMessage } from 'src/lib/decorators/responseMessage.decorator';
import { ApiResponseInterceptor } from 'src/lib/interceptors/response.interceptor';
import { SupportedBanksResponse } from 'src/dtos/responses/paymentProviders.response';
import { CurrencyResponse } from 'src/dtos/responses/resources.response';
import { ResourcesService } from './resources.service';

@Controller('resources')
@ApiTags('Resources')
@ApiExtraModels(CurrencyResponse, SupportedBanksResponse)
@UseInterceptors(ApiResponseInterceptor)
export class ResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

  @Get('currencies')
  @ResponseMessage(Constants.ResourcesCurrenciesMessage)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(CurrencyResponse, HttpStatus.OK, true)
  public getActiveCurrencies(): Promise<CurrencyResponse[]> {
    return this.resourcesService.getActiveCurrencies();
  }

  @Get('banks/:country')
  @ResponseMessage(Constants.ResourcesBanksMessage)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(SupportedBanksResponse, HttpStatus.OK, true)
  public getSupportedBanks(
    @Param() params: SupportedBanksCountry,
  ): Promise<SupportedBanksResponse[]> {
    return this.resourcesService.getSupportedBanks(params.country);
  }
}
