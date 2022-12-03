import { ApiProperty, ApiPropertyOptional, PickType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEmail,
  IsJWT,
  IsMobilePhone,
  IsNotEmpty,
  IsNotEmptyObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { WithdrawalAccountDto } from './account.dto';

export class AuthSigninDto {
  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({ description: 'User email' })
  public readonly email: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'User password' })
  public readonly password: string;
}

export class AuthSignupDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'User first name' })
  public readonly firstName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'User last name' })
  public readonly lastName: string;

  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({ description: 'User email' })
  public email: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Choice user name' })
  public userName: string;

  @IsMobilePhone()
  @IsNotEmpty()
  @ApiProperty({ description: 'User phone number' })
  public phoneNumber: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Choice user password' })
  public password: string;

  @IsNotEmptyObject()
  @ValidateNested()
  @IsOptional()
  @Type(() => WithdrawalAccountDto)
  @ApiPropertyOptional({ description: 'optional user withdrawl account' })
  public withdrawalAccount?: WithdrawalAccountDto;
}

export class AuthLogoutQueryDto {
  @IsJWT()
  @IsNotEmpty()
  @ApiProperty({ description: 'Refresh token' })
  public readonly refreshToken: string;
}

export class AuthForgotPasswordDto {
  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({ description: 'Email to send reset password link' })
  public readonly email: string;
}

export class AuthResetTokenDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Password reset token' })
  public readonly token: string;
}

export class AuthResetPasswordDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'New user password' })
  public password: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'New user password' })
  public confirmPassword: string;
}

export class AuthVerificationEmailDto {
  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({ description: 'User email' })
  public email: string;
}

export class AuthEmailVerificationTokenDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'User email verification token' })
  public token: string;
}

export class AuthVerifySignupDetailsDto extends PickType(AuthSignupDto, [
  'userName',
  'email',
  'phoneNumber',
] as const) {}

export class AuthUserIdDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'User id' })
  public readonly userId: string;
}
