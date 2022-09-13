import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  MaxFileSizeValidator,
  ParseFilePipe,
  Put,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiExtraModels, ApiTags } from '@nestjs/swagger';
import {
  ChangePasswordSecuritySettingsDto,
  EditUserInformationDto,
  EditUserNotificationPreferenceDto,
  UserNotificationPreferenceDto,
} from 'src/dtos/users.dto';
import { Constants } from 'src/lib/constants';
import { CustomOpenApiSuccessResponse } from 'src/lib/decorators/customOpenApiSuccessResponse.decorator';
import { RequestUser } from 'src/lib/decorators/requestUser.docorator';
import { ResponseMessage } from 'src/lib/decorators/responseMessage.decorator';
import { ApiResponseInterceptor } from 'src/lib/interceptors/response.interceptor';
import { UserInformationResponse } from 'src/lib/responses/users.response';
import { DecodedJwt } from 'src/types/auth';
import { AccessTokenAuthGuard } from '../auth/guards/accessToken.guard';
import { UsersService } from './users.service';

@Controller('users')
@ApiTags('Users')
@ApiExtraModels(
  UserInformationResponse,
  EditUserInformationDto,
  UserNotificationPreferenceDto,
)
@UseInterceptors(ApiResponseInterceptor)
export class UsersController {
  [x: string]: any;
  constructor(private userService: UsersService) {}

  @Get('info')
  @ResponseMessage(Constants.UserInfoMessage)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(UserInformationResponse)
  public getUserInformation(
    @RequestUser() user: DecodedJwt,
  ): Promise<UserInformationResponse> {
    return this.userService.getUserInformation(user.sub);
  }

  @Put('info/edit')
  @UseInterceptors(FileInterceptor('profileImage'))
  @ResponseMessage(Constants.EditUserInfoMessage)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(EditUserInformationDto)
  public editUserInformation(
    @RequestUser() user: DecodedJwt,
    @Body() body: EditUserInformationDto,
    @UploadedFile(
      new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: 800 * 1024 })],
      }),
    )
    file: Express.Multer.File,
  ): Promise<EditUserInformationDto> {
    // console.log('\n\n\n', { file }, '\n\n\n');
    return this.userService.editUserInformation(user.sub, {
      ...body,
      profilePicture: file,
    });
  }

  @Put('security/change-password')
  @ResponseMessage(Constants.ChangeUserPasswrodMessage)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse()
  public changeUserPasswordSecuritySetting(
    @RequestUser() user: DecodedJwt,
    @Body() body: ChangePasswordSecuritySettingsDto,
  ): Promise<null> {
    return this.userService.changeUserPassword(user.sub, body);
  }

  @Get('notification-preferences')
  @ResponseMessage(Constants.GetNotificationPreferenceMessage)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(UserNotificationPreferenceDto)
  public getUserNotificationPreference(
    @RequestUser() user: DecodedJwt,
  ): Promise<UserNotificationPreferenceDto> {
    return this.userService.getNotificationPreference(user.sub);
  }

  @Put('notification-preferences')
  @ResponseMessage(Constants.UpdateUserNotificationPreferenceMessage)
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(UserNotificationPreferenceDto)
  public editUserNotificationPreference(
    @RequestUser() user: DecodedJwt,
    @Body() body: EditUserNotificationPreferenceDto,
  ): Promise<UserNotificationPreferenceDto> {
    return this.userService.editNotificationPreference(user.sub, body);
  }
}
