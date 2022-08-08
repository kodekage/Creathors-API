import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { AuthSigninDto, AuthSignupDto } from 'src/dto/auth.dto';
import { AuthService, DecodedJwt } from './auth.service';
import { RefreshTokenAuthGuard } from './refreshToken.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('signup')
  @HttpCode(HttpStatus.CREATED)
  public signUp(@Body() body: AuthSignupDto) {
    return this.authService.signUp(body);
  }

  @Post('signin')
  @HttpCode(HttpStatus.OK)
  public signIn(@Body() body: AuthSigninDto) {
    return this.authService.signIn(body);
  }

  @Post('/token/refresh')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RefreshTokenAuthGuard)
  public refreshToken(@Req() req: Request) {
    const user = req.user as DecodedJwt;
    return this.authService.refreshToken(user);
  }
}
