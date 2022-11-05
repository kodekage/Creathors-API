import { ApiProperty, PickType } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsUrl, IsUUID } from 'class-validator';
import { AuthSignupDto } from 'src/dtos/auth.dto';

export class UserInformationResponse extends PickType(AuthSignupDto, [
  'email',
  'firstName',
  'lastName',
  'userName',
  'phoneNumber',
]) {
  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({ description: 'User ID' })
  public readonly id: string;

  @IsBoolean()
  @IsNotEmpty()
  @ApiProperty({ description: 'User email verification' })
  public readonly isEmailVerified: boolean;

  @IsUrl()
  @IsNotEmpty()
  @ApiProperty({ description: 'User profile image url' })
  public readonly profilePictureUrl: string;
}

export class StoreCreator extends PickType(UserInformationResponse, [
  'email',
  'phoneNumber',
  'firstName',
  'lastName',
] as const) {}
