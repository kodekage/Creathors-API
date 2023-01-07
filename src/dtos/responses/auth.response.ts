import { ApiProperty, PickType } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, IsUrl } from 'class-validator';
import { AuthSignupDto } from 'src/dtos/auth.dto';

export class AuthUserSignupResponse extends PickType(AuthSignupDto, [
  'email',
  'userName',
] as const) {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'User id' })
  public readonly id: string;
}

export class AuthUserSigninResponse extends PickType(AuthSignupDto, [
  'email',
  'firstName',
  'lastName',
] as const) {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'User id' })
  public readonly id: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Access token' })
  public readonly accessToken: string;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ description: 'Access token expiry' })
  public readonly accessTokenExpiry: number;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Refresh token' })
  public readonly refreshToken: string;
}

export class AuthTokens extends PickType(AuthUserSigninResponse, [
  'accessToken',
  'accessTokenExpiry',
  'refreshToken',
] as const) {}

export class AuthForgotPasswordResponse {
  @IsUrl()
  @IsNotEmpty()
  @ApiProperty({ description: 'Password reset URL' })
  public readonly link: string;
}
