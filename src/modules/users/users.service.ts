import { BadRequestException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import {
  ChangePasswordSecuritySettingsDto,
  EditUserInformationDto,
  EditUserNotificationPreferenceDto,
  UserNotificationPreferenceDto,
} from 'src/dtos/users.dto';
import { IUsersService } from 'src/interfaces/iUsersService';
// import { CloudinaryRepository } from 'src/lib/repositories/mediaProcessor/cloudinary/cloudinary.repository';
import { GoogleCloudStorageRepository } from 'src/lib/repositories/mediaProcessor/gcloudStorage.repository';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { UserInformationResponse } from 'src/dtos/responses/users.response';

@Injectable()
export class UsersService implements IUsersService {
  constructor(
    private prismaRepository: PrismaRepository,
    private mediaProcessor: GoogleCloudStorageRepository,
  ) {}

  public async getUserInformation(
    userId: string,
  ): Promise<UserInformationResponse> {
    const user = await this.prismaRepository.user
      .findFirst({ where: { id: userId } })
      .catch((error) => {
        throw new BadRequestException(error);
      });

    const result: UserInformationResponse = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      userName: user.userName,
      isEmailVerified: user.isEmailVerified,
      profilePictureUrl: user.profilePictureUrl,
    };

    return result;
  }

  public async editUserInformation(
    userId: string,
    body: EditUserInformationDto & { profilePicture: Express.Multer.File },
  ): Promise<EditUserInformationDto> {
    const result =
      body.profilePicture &&
      (await this.mediaProcessor.uploadProfilePicture(
        body.profilePicture,
        userId,
      ));

    const data: any = {
      email: body.email.trim(),
      firstName: body.firstName.trim(),
      lastName: body.lastName.trim(),
      phoneNumber: body.phoneNumber,
    };

    if (result) {
      data.profilePictureUrl = result.url;
    }

    const user = await this.prismaRepository.user.update({
      where: { id: userId },
      data,
    });

    const response: EditUserInformationDto = {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      profilePictureUrl: user.profilePictureUrl,
    };

    return response;
  }

  public async changeUserPassword(
    userId: string,
    body: ChangePasswordSecuritySettingsDto,
  ): Promise<null> {
    const user = await this.prismaRepository.user.findFirst({
      where: { id: userId },
      select: { id: true, password: true },
    });
    const validPassword = await bcrypt.compare(
      body.currentPassword,
      user.password,
    );

    if (!validPassword)
      throw new BadRequestException(
        'the current password field value is incorrect',
      );
    if (body.newPassword !== body.confirmNewPassword)
      throw new BadRequestException('password mis-match');

    const newPasswordHash = await bcrypt.hash(body.newPassword, 10);
    await this.prismaRepository.user.update({
      where: { id: userId },
      data: { password: newPasswordHash },
    });

    return null;
  }

  public async getNotificationPreference(
    userId: string,
  ): Promise<UserNotificationPreferenceDto> {
    const user =
      await this.prismaRepository.userNotificationConfiguration.findFirst({
        where: { userId },
      });

    return {
      id: user.id,
      login: {
        email: user.loginEmailAlert,
        push: user.loginPushAlert,
      },
      transaction: {
        email: user.transactionEmailAlert,
        push: user.transactionPushAlert,
      },
    };
  }

  public async editNotificationPreference(
    userId: string,
    data: EditUserNotificationPreferenceDto,
  ): Promise<UserNotificationPreferenceDto> {
    const user =
      await this.prismaRepository.userNotificationConfiguration.update({
        where: { userId },
        data: {
          loginEmailAlert: data.login.email,
          loginPushAlert: data.login.push,
          transactionEmailAlert: data.transaction.email,
          transactionPushAlert: data.transaction.push,
        },
      });

    return {
      id: user.id,
      login: {
        email: user.loginEmailAlert,
        push: user.loginPushAlert,
      },
      transaction: {
        email: user.transactionEmailAlert,
        push: user.transactionPushAlert,
      },
    };
  }
}
