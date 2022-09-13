import { ApiProperty, PickType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsNotEmpty,
  IsNotEmptyObject,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { AuthSignupDto } from './auth.dto';

export class EditUserInformationDto extends PickType(AuthSignupDto, [
  'email',
  'firstName',
  'lastName',
  'phoneNumber',
]) {
  @IsUrl()
  @IsOptional()
  @ApiProperty({ description: 'User profile image url' })
  public readonly profilePictureUrl?: string;
}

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

class NotificationTypes {
  @IsBoolean()
  @IsNotEmpty()
  @ApiProperty({ description: 'email notification' })
  public readonly email: boolean;

  @IsBoolean()
  @IsNotEmpty()
  @ApiProperty({ description: 'push notification' })
  public readonly push: boolean;
}

export class UserNotificationPreferenceDto {
  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({ description: 'notification settings ID' })
  public id: string;

  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => NotificationTypes)
  @ApiProperty({ description: 'Login notification' })
  public readonly login: NotificationTypes;

  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => NotificationTypes)
  @ApiProperty({ description: 'Transaction notification' })
  public readonly transaction: NotificationTypes;
}

export class EditUserNotificationPreferenceDto {
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => NotificationTypes)
  @ApiProperty({ description: 'Login notification' })
  public readonly login: NotificationTypes;

  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => NotificationTypes)
  @ApiProperty({ description: 'Transaction notification' })
  public readonly transaction: NotificationTypes;
}

export class UserNotificationIdDto extends PickType(
  UserNotificationPreferenceDto,
  ['id'] as const,
) {}
