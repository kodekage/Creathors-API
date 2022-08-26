import {
  EditUserInformationDto,
  ChangePasswordSecuritySettingsDto,
} from 'src/dtos/users.dto';
import { UserInformationResponse } from 'src/lib/responses/users.response';

/**
 * Driver port for the UsersController adapter
 */
export interface IUsersService {
  getUserInformation(userId: string): Promise<UserInformationResponse>;

  editUserInformation(
    userId: string,
    body: EditUserInformationDto,
  ): Promise<EditUserInformationDto>;

  changeUserPassword(
    userId: string,
    body: ChangePasswordSecuritySettingsDto,
  ): Promise<null>;
}
