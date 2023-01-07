import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiTags, ApiExtraModels } from '@nestjs/swagger';
import { Constants } from 'src/lib/constants';
import { CustomOpenApiSuccessResponse } from 'src/lib/decorators/customOpenApiSuccessResponse.decorator';
import { RequestUser } from 'src/lib/decorators/requestUser.docorator';
import { ResponseMessage } from 'src/lib/decorators/responseMessage.decorator';
import { ApiResponseInterceptor } from 'src/lib/interceptors/response.interceptor';
import { UserAnalyticsResponse } from 'src/dtos/responses/analytics.response';
import { DecodedJwt } from 'src/types/auth';
import { AccessTokenAuthGuard } from '../auth/guards/accessToken.guard';
import { AnalyticsService } from './analytics.service';

@Controller('analytics')
@ApiTags('Analytics')
@ApiExtraModels(UserAnalyticsResponse)
@UseInterceptors(ApiResponseInterceptor)
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Get('')
  @ResponseMessage(Constants.UserAnalytics)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(UserAnalyticsResponse, HttpStatus.OK)
  @UseGuards(AccessTokenAuthGuard)
  public initiateUserWithdrawal(
    @RequestUser() user: DecodedJwt,
  ): Promise<UserAnalyticsResponse> {
    return this.analyticsService.userAnalytics(user.sub);
  }
}
