import { PickType } from '@nestjs/swagger';
import { AuthSignupDto } from './auth.dto';

export class EditUserInformationDto extends PickType(AuthSignupDto, [
  'email',
  'firstName',
  'lastName',
  'phoneNumber',
]) {}
