import {
  EditUserInformationDto,
  ChangePasswordSecuritySettingsDto,
  UserNotificationPreferenceDto,
  EditUserNotificationPreferenceDto,
} from 'src/dtos/users.dto';
import { UserInformationResponse } from 'src/dtos/responses/users.response';

/**
 * Driver port for the UsersController adapter
 */
export interface IUsersService {
  /**
   * Returns user profile information
   *
   * @param userId
   */
  getUserInformation(userId: string): Promise<UserInformationResponse>;

  /**
   * Edits user profile information
   *
   * @param userId
   * @param body
   */
  editUserInformation(
    userId: string,
    body: EditUserInformationDto,
  ): Promise<EditUserInformationDto>;

  /**
   * Updates users login password
   *
   * @param userId
   * @param body
   */
  changeUserPassword(
    userId: string,
    body: ChangePasswordSecuritySettingsDto,
  ): Promise<null>;

  /**
   * Returns object containing user notification settings
   *
   * @param userid
   */
  getNotificationPreference(
    userid: string,
  ): Promise<UserNotificationPreferenceDto>;

  /**
   * Edits user notification settings
   *
   * @param userId
   * @param data
   */
  editNotificationPreference(
    userId: string,
    data: EditUserNotificationPreferenceDto,
  ): Promise<UserNotificationPreferenceDto>;
}
