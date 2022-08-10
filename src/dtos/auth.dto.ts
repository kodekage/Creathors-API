import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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
  @ApiProperty({ description: 'refresh token' })
  public readonly refreshToken: string;
}
