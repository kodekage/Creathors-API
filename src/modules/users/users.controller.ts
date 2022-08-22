import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Put,
  UseFilters,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiResponse, ApiTags } from '@nestjs/swagger';
import { ResponseDto } from 'src/dtos/response.dto';
import {
  ChangePasswordSecuritySettingsDto,
  EditUserInformationDto,
} from 'src/dtos/users.dto';
import { RequestUser } from 'src/lib/decorators/requestUser.docorator';
import { HttpExceptionFilter } from 'src/lib/exceptions/httpExecption.filter';
import { PrismaClientKnownErrorsExceptionFiler } from 'src/lib/exceptions/prismaException.filter';
import { ApiResponseInterceptor } from 'src/lib/interceptors/response.interceptor';
import { UserInformationResponse } from 'src/lib/responses/users.response';
import { DecodedJwt } from 'src/types/auth';
import { AccessTokenAuthGuard } from '../auth/guards/accessToken.guard';
import { UsersService } from './users.service';

@Controller('users')
@UseInterceptors(ApiResponseInterceptor)
@UseFilters(PrismaClientKnownErrorsExceptionFiler, HttpExceptionFilter)
@ApiTags('Users')
export class UsersController {
  constructor(private userService: UsersService) {}

  @Get('info')
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ type: () => ResponseDto<UserInformationResponse> })
  public getUserInformation(
    @RequestUser() user: DecodedJwt,
  ): Promise<UserInformationResponse> {
    return this.userService.getUserInformation(user.sub);
  }

  @Put('info/edit')
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ type: () => ResponseDto<EditUserInformationDto> })
  public editUserInformation(
    @RequestUser() user: DecodedJwt,
    @Body() body: EditUserInformationDto,
  ): Promise<EditUserInformationDto> {
    return this.userService.editUserInformation(user.sub, body);
  }

  @Put('security/change-password')
  @UseGuards(AccessTokenAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ type: () => ResponseDto<null> })
  public changeUserPasswordSecuritySetting(
    @RequestUser() user: DecodedJwt,
    @Body() body: ChangePasswordSecuritySettingsDto,
  ): Promise<null> {
    return this.userService.changeUserPassword(user.sub, body);
  }
}
