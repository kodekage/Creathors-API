import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Req,
  UseFilters,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { Constants } from 'src/lib/constants';
import { ResponseMessage } from 'src/lib/decorators/responseMessage.decorator';
import {
  AuthForgotPasswordDto,
  AuthLogoutQueryDto,
  AuthResetPasswordDto,
  AuthResetTokenDto,
  AuthSigninDto,
  AuthSignupDto,
} from 'src/dtos/auth.dto';
import { ResponseDto } from 'src/dtos/response.dto';
import { HttpExceptionFilter } from 'src/lib/exceptions/httpExecption.filter';
import { PrismaClientKnownErrorsExceptionFiler } from 'src/lib/exceptions/prismaException.filter';
import { ApiResponseInterceptor } from 'src/lib/interceptors/response.interceptor';
import {
  AuthForgotPasswordResponse,
  AuthTokens,
  AuthUserSigninResponse,
  AuthUserSignupResponse,
} from 'src/lib/responses/auth.response';
import { DecodedJwt } from 'src/types/auth';
import { AuthService } from './auth.service';
import { RefreshTokenAuthGuard } from './guards/refreshToken.guard';

@Controller('auth')
@UseInterceptors(ApiResponseInterceptor)
@UseFilters(PrismaClientKnownErrorsExceptionFiler, HttpExceptionFilter)
@ApiTags('Auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('signup')
  @ResponseMessage(Constants.UserSignupMessage)
  @HttpCode(HttpStatus.CREATED)
  @ApiResponse({
    status: HttpStatus.CREATED,
    type: () => ResponseDto<AuthUserSignupResponse>,
  })
  public signUp(@Body() body: AuthSignupDto): Promise<AuthUserSignupResponse> {
    return this.authService.signUp(body);
  }

  @Post('signin')
  @ResponseMessage(Constants.UserLoginMessage)
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ type: () => ResponseDto<AuthUserSigninResponse> })
  public signIn(@Body() body: AuthSigninDto): Promise<AuthUserSigninResponse> {
    return this.authService.signIn(body);
  }

  @Post('logout')
  @ResponseMessage(Constants.UserLogoutMessage)
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ type: () => ResponseDto<null> })
  public logout(@Query() query: AuthLogoutQueryDto): Promise<null> {
    return this.authService.logOut(query);
  }

  @Post('/token/refresh')
  @ResponseMessage(Constants.RefreshTokenMessage)
  @HttpCode(HttpStatus.OK)
  @UseGuards(RefreshTokenAuthGuard)
  @ApiResponse({ type: () => ResponseDto<AuthTokens> })
  public refreshToken(@Req() req: Request): Promise<AuthTokens> {
    const user = req.user as DecodedJwt;
    return this.authService.refreshToken(user);
  }

  @Post('forgot-password')
  @ResponseMessage(Constants.ForgotPasswordMessage)
  @HttpCode(HttpStatus.CREATED)
  @ApiResponse({ type: () => ResponseDto<AuthForgotPasswordResponse> })
  public forgotPassword(
    @Body() body: AuthForgotPasswordDto,
  ): Promise<AuthForgotPasswordResponse> {
    return this.authService.forgotPassword(body);
  }

  @Post('reset-password')
  @ResponseMessage(Constants.PasswordResetMessage)
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ type: () => ResponseDto<null> })
  public resetPassword(
    @Query() query: AuthResetTokenDto,
    @Body() body: AuthResetPasswordDto,
  ): Promise<null> {
    return this.authService.resetPassword(query, body);
  }
}
