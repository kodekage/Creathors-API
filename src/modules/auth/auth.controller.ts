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
import { ApiTags } from '@nestjs/swagger';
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
  IAuthUserSigninResponse,
  IAuthUserSignupResponse,
} from 'src/interfaces/auth';
import { AuthService, DecodedJwt, Tokens } from './auth.service';
import { RefreshTokenAuthGuard } from './guards/refreshToken.guard';

@Controller('auth')
@UseFilters(PrismaClientKnownErrorsExceptionFiler, HttpExceptionFilter)
@ApiTags('Auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('signup')
  @HttpCode(HttpStatus.CREATED)
  public signUp(
    @Body() body: AuthSignupDto,
  ): Promise<ResponseDto<IAuthUserSignupResponse>> {
    return this.authService.signUp(body);
  }

  @Post('signin')
  @HttpCode(HttpStatus.OK)
  public signIn(
    @Body() body: AuthSigninDto,
  ): Promise<ResponseDto<IAuthUserSigninResponse>> {
    return this.authService.signIn(body);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  public logout(
    @Query() query: AuthLogoutQueryDto,
  ): Promise<ResponseDto<null>> {
    return this.authService.logOut(query);
  }

  @Post('/token/refresh')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RefreshTokenAuthGuard)
  public refreshToken(@Req() req: Request): Promise<ResponseDto<Tokens>> {
    const user = req.user as DecodedJwt;
    return this.authService.refreshToken(user);
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.CREATED)
  public forgotPassword(
    @Body() body: AuthForgotPasswordDto,
  ): Promise<ResponseDto<{ link: string }>> {
    return this.authService.forgotPassword(body);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  public resetPassword(
    @Query() query: AuthResetTokenDto,
    @Body() body: AuthResetPasswordDto,
  ): Promise<ResponseDto<null>> {
    return this.authService.resetPassword(query, body);
  }
}
