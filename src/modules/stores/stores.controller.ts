import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiTags, ApiExtraModels } from '@nestjs/swagger';
import { CreateStoreDto } from 'src/dtos/stores.dto';
import { Constants } from 'src/lib/constants';
import { CustomOpenApiSuccessResponse } from 'src/lib/decorators/customOpenApiSuccessResponse.decorator';
import { RequestUser } from 'src/lib/decorators/requestUser.docorator';
import { ResponseMessage } from 'src/lib/decorators/responseMessage.decorator';
import { ApiResponseInterceptor } from 'src/lib/interceptors/response.interceptor';
import { CreateStoreResponse } from 'src/lib/responses/stores.response';
import { DecodedJwt } from 'src/types/auth';
import { AccessTokenAuthGuard } from '../auth/guards/accessToken.guard';
import { StoresService } from './stores.service';

@Controller('stores')
@ApiTags('Stores')
@ApiExtraModels(CreateStoreResponse)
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
}
