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
} from '@nestjs/common';
import { ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import {
  AuthForgotPasswordDto,
  AuthLogoutQueryDto,
  AuthResetPasswordDto,
  AuthResetTokenDto,
  AuthSigninDto,
  AuthSignupDto,
} from 'src/dtos/auth.dto';
import { ResponseDto } from 'src/dtos/response.dto';
import { HttpExceptionFilter } from 'src/exceptions/httpExecption.filter';
import { PrismaClientKnownErrorsExceptionFiler } from 'src/exceptions/prismaException.filter';
import {
  AuthForgotPasswordResponse,
  AuthTokens,
  AuthUserSigninResponse,
  AuthUserSignupResponse,
} from 'src/responses/auth.response';
import { DecodedJwt } from 'src/types/auth';
import { AuthService } from './auth.service';
import { RefreshTokenAuthGuard } from './guards/refreshToken.guard';

@Controller('auth')
@UseFilters(PrismaClientKnownErrorsExceptionFiler, HttpExceptionFilter)
@ApiTags('Auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('signup')
  @HttpCode(HttpStatus.CREATED)
  @ApiResponse({
    status: HttpStatus.CREATED,
    type: () => ResponseDto<AuthUserSignupResponse>,
  })
  public signUp(
    @Body() body: AuthSignupDto,
  ): Promise<ResponseDto<AuthUserSignupResponse>> {
    return this.authService.signUp(body);
  }

  @Post('signin')
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ type: () => ResponseDto<AuthUserSigninResponse> })
  public signIn(
    @Body() body: AuthSigninDto,
  ): Promise<ResponseDto<AuthUserSigninResponse>> {
    return this.authService.signIn(body);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ type: () => ResponseDto<null> })
  public logout(
    @Query() query: AuthLogoutQueryDto,
  ): Promise<ResponseDto<null>> {
    return this.authService.logOut(query);
  }

  @Post('/token/refresh')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RefreshTokenAuthGuard)
  @ApiResponse({ type: () => ResponseDto<AuthTokens> })
  public refreshToken(@Req() req: Request): Promise<ResponseDto<AuthTokens>> {
    const user = req.user as DecodedJwt;
    return this.authService.refreshToken(user);
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.CREATED)
  @ApiResponse({ type: () => ResponseDto<AuthForgotPasswordResponse> })
  public forgotPassword(
    @Body() body: AuthForgotPasswordDto,
  ): Promise<ResponseDto<AuthForgotPasswordResponse>> {
    return this.authService.forgotPassword(body);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ type: () => ResponseDto<null> })
  public resetPassword(
    @Query() query: AuthResetTokenDto,
    @Body() body: AuthResetPasswordDto,
  ): Promise<ResponseDto<null>> {
    return this.authService.resetPassword(query, body);
  }
}
