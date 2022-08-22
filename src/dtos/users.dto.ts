import { ApiProperty, PickType } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { AuthSignupDto } from './auth.dto';

export class EditUserInformationDto extends PickType(AuthSignupDto, [
  'email',
  'firstName',
  'lastName',
  'phoneNumber',
]) {}

export class ChangePasswordSecuritySettingsDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'User current password' })
  public readonly currentPassword: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'User new password' })
  public readonly newPassword: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'User new password' })
  public readonly confirmNewPassword: string;
}
