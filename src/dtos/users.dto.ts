import { ApiProperty, PickType } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";
import { AuthSignupDto } from "./auth.dto";

export class EditUserInformationDto extends PickType(AuthSignupDto, [
    'email',
    'firstName',
    'lastName',
    'phoneNumber'
  ]) {}
  