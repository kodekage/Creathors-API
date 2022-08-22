import { BadRequestException, Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';
import {
  ChangePasswordSecuritySettingsDto,
  EditUserInformationDto,
} from 'src/dtos/users.dto';
import { UserInformationResponse } from 'src/lib/responses/users.response';
import { PrismaService } from 'src/lib/services/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prismaService: PrismaService) {}

  public async getUserInformation(
    userId: string,
  ): Promise<UserInformationResponse> {
    const user = await this.prismaService.user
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
    };

    return result;
  }

  public async editUserInformation(
    userId: string,
    body: EditUserInformationDto,
  ): Promise<EditUserInformationDto> {
    const user = await this.prismaService.user.update({
      where: { id: userId },
      data: {
        email: body.email,
        firstName: body.firstName,
        lastName: body.lastName,
        phoneNumber: body.phoneNumber,
      },
    });

    const data: EditUserInformationDto = {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phoneNumber: user.phoneNumber,
    };

    return data;
  }

  public async changeUserPassword(
    userId: string,
    body: ChangePasswordSecuritySettingsDto,
  ): Promise<null> {
    const user = await this.prismaService.user.findFirst({
      where: { id: userId },
      select: { id: true, password: true },
    });
    const validPassword = await argon2.verify(
      user.password,
      body.currentPassword,
    );

    if (!validPassword)
      throw new BadRequestException(
        'the current password field value is incorrect',
      );
    if (body.newPassword !== body.confirmNewPassword)
      throw new BadRequestException('password mis-match');

    const newPasswordHash = await argon2.hash(body.newPassword);
    await this.prismaService.user.update({
      where: { id: userId },
      data: { password: newPasswordHash },
    });

    return null;
  }
}
