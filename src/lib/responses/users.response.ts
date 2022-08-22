import { ApiProperty, PickType } from "@nestjs/swagger";
import { IsNotEmpty, IsUUID } from "class-validator";
import { AuthSignupDto } from "src/dtos/auth.dto";

export class UserInformationResponse extends PickType(AuthSignupDto, [
    'email',
    'firstName',
    'lastName',
    'userName',
    'phoneNumber'
  ]){
    @IsUUID()
    @IsNotEmpty()
    @ApiProperty({ description: 'User ID' })
    public readonly id: string;
}
