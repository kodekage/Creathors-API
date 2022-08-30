import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiExtraModels, ApiTags } from '@nestjs/swagger';
import {
  CreateTipLinkDto,
  EditTipLinkDto,
  TipLinkIdDto,
} from 'src/dtos/tips.dto';
import { Constants } from 'src/lib/constants';
import { CustomOpenApiSuccessResponse } from 'src/lib/decorators/customOpenApiSuccessResponse.decorator';
import { RequestUser } from 'src/lib/decorators/requestUser.docorator';
import { ResponseMessage } from 'src/lib/decorators/responseMessage.decorator';
import { CreateTipLinkResponse } from 'src/lib/responses/tips.response';
import { DecodedJwt } from 'src/types/auth';
import { AccessTokenAuthGuard } from '../auth/guards/accessToken.guard';
import { TipsService } from './tips.service';

@Controller('tips')
@ApiTags('Tips')
@ApiExtraModels(CreateTipLinkResponse)
export class TipsController {
  constructor(private readonly tipsService: TipsService) {}

  @Post()
  @ResponseMessage(Constants.CreateTipLinkMessage)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @CustomOpenApiSuccessResponse(CreateTipLinkResponse, HttpStatus.CREATED)
  public createUserTipLink(
    @RequestUser() user: DecodedJwt,
    @Body() body: CreateTipLinkDto,
  ): Promise<CreateTipLinkResponse> {
    return this.tipsService.createTipLink(user.sub, body);
  }

  @Put(':id')
  @ResponseMessage(Constants.EditTipLinkMessage)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(CreateTipLinkResponse)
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
}
