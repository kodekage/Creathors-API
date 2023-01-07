import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiExtraModels, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request } from 'express';
import { Constants } from 'src/lib/constants';
import { ResponseMessage } from 'src/lib/decorators/responseMessage.decorator';
import {
  AuthEmailVerificationTokenDto,
  AuthForgotPasswordDto,
  AuthLogoutQueryDto,
  AuthResetPasswordDto,
  AuthResetTokenDto,
  AuthSigninDto,
  AuthSignupDto,
  AuthUserIdDto,
  AuthVerificationEmailDto,
  AuthVerifySignupDetailsDto,
} from 'src/dtos/auth.dto';
import {
  AuthForgotPasswordResponse,
  AuthTokens,
  AuthUserSigninResponse,
  AuthUserSignupResponse,
} from 'src/dtos/responses/auth.response';
import { DecodedJwt } from 'src/types/auth';
import { AuthService } from './auth.service';
import { RefreshTokenAuthGuard } from './guards/refreshToken.guard';
import { CustomOpenApiSuccessResponse } from 'src/lib/decorators/customOpenApiSuccessResponse.decorator';
import { ApiResponseInterceptor } from 'src/lib/interceptors/response.interceptor';

@Controller('auth')
@ApiTags('Auth')
@ApiExtraModels(
  AuthUserSignupResponse,
  AuthUserSigninResponse,
  AuthTokens,
  AuthForgotPasswordResponse,
)
@UseInterceptors(ApiResponseInterceptor)
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('signup')
  @ResponseMessage(Constants.UserSignupMessage)
  @HttpCode(HttpStatus.CREATED)
  @CustomOpenApiSuccessResponse(AuthUserSignupResponse, HttpStatus.CREATED)
  public signUp(@Body() body: AuthSignupDto): Promise<AuthUserSignupResponse> {
    return this.authService.signUp(body);
  }

  @Throttle(3, 60)
  @Post('signin')
  @ResponseMessage(Constants.UserLoginMessage)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse(AuthUserSigninResponse)
  public signIn(@Body() body: AuthSigninDto): Promise<AuthUserSigninResponse> {
    return this.authService.signIn(body);
  }

  @Post('logout')
  @ResponseMessage(Constants.UserLogoutMessage)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse()
  public logout(@Query() query: AuthLogoutQueryDto): Promise<void> {
    return this.authService.logOut(query);
  }

  @Post('/token/refresh')
  @ResponseMessage(Constants.RefreshTokenMessage)
  @HttpCode(HttpStatus.OK)
  @UseGuards(RefreshTokenAuthGuard)
  @CustomOpenApiSuccessResponse(AuthTokens)
  public refreshToken(@Req() req: Request): Promise<AuthTokens> {
    const user = req.user as DecodedJwt;
    return this.authService.refreshToken(user);
  }

  @Post('forgot-password')
  @ResponseMessage(Constants.ForgotPasswordMessage)
  @HttpCode(HttpStatus.CREATED)
  @CustomOpenApiSuccessResponse(AuthForgotPasswordResponse, HttpStatus.CREATED)
  public forgotPassword(
    @Body() body: AuthForgotPasswordDto,
  ): Promise<AuthForgotPasswordResponse> {
    return this.authService.forgotPassword(body);
  }

  @Post('reset-password')
  @ResponseMessage(Constants.PasswordResetMessage)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse()
  public resetPassword(
    @Query() query: AuthResetTokenDto,
    @Body() body: AuthResetPasswordDto,
  ): Promise<void> {
    return this.authService.resetPassword(query, body);
  }

  @Post('verify/email')
  @ResponseMessage(Constants.SendEmailVerificationTokenLink)
  @HttpCode(HttpStatus.CREATED)
  @CustomOpenApiSuccessResponse(undefined, HttpStatus.CREATED)
  public sendEmailVerifcationLink(
    @Body() body: AuthVerificationEmailDto,
  ): Promise<void> {
    return this.authService.sendEmailVerifcationLink(body.email);
  }

  @Get('verify/email/:token')
  @ResponseMessage(Constants.ValidateEmailVerificationTOkenMessage)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse()
  public validateEmailVerificationToken(
    @Param() params: AuthEmailVerificationTokenDto,
  ): Promise<string> {
    return this.authService.validateEmailVerificationToken(params.token);
  }

  @Post('verify/signup')
  @ResponseMessage(Constants.VerifyTipLinkMessage)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse()
  public verifySignupDetails(
    @Body() body: AuthVerifySignupDetailsDto,
  ): Promise<void> {
    return this.authService.verifySignupDetails(body);
  }

  @Post('block/:userId')
  @ResponseMessage(Constants.BlockUserMessage)
  @HttpCode(HttpStatus.OK)
  @CustomOpenApiSuccessResponse()
  public blockUserAccount(
    @Param() params: AuthUserIdDto,
  ): Promise<AuthUserSignupResponse & { blocked: boolean }> {
    return this.authService.blockUser(params.userId);
  }
}
