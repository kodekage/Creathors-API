import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import {
  ChangePasswordSecuritySettingsDto,
  EditUserInformationDto,
  EditUserNotificationPreferenceDto,
  UserNotificationPreferenceDto,
} from 'src/dtos/users.dto';
import { GoogleCloudStorageRepository } from 'src/lib/repositories/mediaProcessor/gcloudStorage.repository';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { UserInformationResponse } from 'src/dtos/responses/users.response';
import {
  MockMediaProcessor,
  MockPrismaService,
  mockUser,
} from 'src/utils/testMocks';
import { Readable } from 'stream';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let userService: UsersService;
  const userId = 'c4ae9199-2c5b-4d53-94dd-47855995e261';

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: PrismaRepository, useValue: MockPrismaService },
        { provide: GoogleCloudStorageRepository, useValue: MockMediaProcessor },
      ],
    }).compile();

    userService = module.get<UsersService>(UsersService);
  });

  test('should be defined', () => {
    expect(userService).toBeDefined();
  });

  describe('getUserInformation', () => {
    test('should return profile info', async () => {
      // Arrange
      const expected: UserInformationResponse = {
        id: 'c4ae9199-2c5b-4d53-94dd-47855995e261',
        firstName: 'Prosper',
        lastName: 'Opara',
        email: 'test@test.test',
        phoneNumber: '08100724509',
        userName: 'test',
        isEmailVerified: true,
        profilePictureUrl: 'https://example.com/i.png',
      };
      MockPrismaService.user.findFirst.mockResolvedValueOnce(expected);

      // Act
      const result = await userService.getUserInformation(expected.id);

      // Assert
      expect(MockPrismaService.user.findFirst).toBeCalled();
      expect(result).toEqual(expected);
    });

    test('should throw bad request error if query errors', async () => {
      // Arrange
      MockPrismaService.user.findFirst.mockRejectedValueOnce(
        new BadRequestException('bad request'),
      );

      // Act
      const result = userService.getUserInformation(userId);

      // Assert
      expect(MockPrismaService.user.findFirst).toBeCalled();
      expect(result).rejects.toThrowError();
    });
  });

  describe('editUserInformation', () => {
    test('should return edited user data for successful edits', async () => {
      // Arrange
      const editData: EditUserInformationDto = {
        firstName: 'Prosper',
        lastName: 'Opara',
        email: 'test@test.test',
        phoneNumber: '08100724509',
        profilePictureUrl: 'https://example.com/exampl.png',
      };
      const file: Express.Multer.File = {
        fieldname: '',
        originalname: '',
        encoding: '',
        mimetype: '',
        size: 0,
        stream: new Readable(),
        destination: '',
        filename: '',
        path: '',
        buffer: undefined,
      };
      MockPrismaService.user.update.mockResolvedValueOnce(editData);

      // Act
      const result = await userService.editUserInformation(userId, {
        ...editData,
        profilePicture: file,
      });

      // Assert
      expect(MockPrismaService.user.update).toBeCalled();
      expect(result).toStrictEqual(editData);
    });
  });

  describe('changeUserPassword', () => {
    test('should not update password if current password is wrong', async () => {
      // Arrange
      const body: ChangePasswordSecuritySettingsDto = {
        currentPassword: 'test',
        newPassword: 'testing',
        confirmNewPassword: 'testing',
      };
      MockPrismaService.user.findFirst.mockResolvedValueOnce({
        id: userId,
        password: 'wrong',
      });
      jest.spyOn(bcrypt, 'compare').mockImplementationOnce(() => false);

      // Act
      const result = userService.changeUserPassword(userId, body);

      // Arrange
      expect(MockPrismaService.user.findFirst).toBeCalled();
      expect(MockPrismaService.user.update).not.toBeCalled();
      expect(result).rejects.toThrowError(
        'the current password field value is incorrect',
      );
    });

    test('should not update password if new passwords mismatch', async () => {
      // Arrange
      const body: ChangePasswordSecuritySettingsDto = {
        currentPassword: 'test',
        newPassword: 'testing',
        confirmNewPassword: 'testingss',
      };
      jest.spyOn(bcrypt, 'compare').mockImplementationOnce(() => true);

      // Act
      const result = userService.changeUserPassword(userId, body);

      // Arrange
      expect(MockPrismaService.user.update).not.toBeCalled();
      expect(result).rejects.toThrowError('password mis-match');
    });

    test('should update password', async () => {
      // Arrange
      const body: ChangePasswordSecuritySettingsDto = {
        currentPassword: 'test',
        newPassword: 'testing',
        confirmNewPassword: 'testing',
      };
      jest.spyOn(bcrypt, 'compare').mockImplementationOnce(() => true);

      // Act
      const result = await userService.changeUserPassword(userId, body);

      // Arrange
      expect(MockPrismaService.user.update).toBeCalled();
      expect(result).toBeNull();
    });
  });

  describe('getNotificationPreference', () => {
    test('should return user notification settings', async () => {
      // Arrange
      const expected: UserNotificationPreferenceDto = {
        id: 'c4ae9199-2c5b-4d53-94dd-47855995e261',
        login: {
          email: true,
          push: true,
        },
        transaction: {
          email: false,
          push: true,
        },
      };
      MockPrismaService.userNotificationConfiguration.findFirst.mockResolvedValueOnce(
        {
          id: expected.id,
          loginEmailAlert: true,
          loginPushAlert: true,
          transactionEmailAlert: false,
          transactionPushAlert: true,
        },
      );

      // Act
      const result = await userService.getNotificationPreference(mockUser.sub);

      // Assert
      expect(
        MockPrismaService.userNotificationConfiguration.findFirst,
      ).toBeCalled();
      expect(result).toEqual(expected);
    });
  });

  describe('editNotificationPreference', () => {
    test('should update user notification settings', async () => {
      // Arrange
      const data: EditUserNotificationPreferenceDto = {
        login: {
          email: true,
          push: true,
        },
        transaction: {
          email: false,
          push: true,
        },
      };
      MockPrismaService.userNotificationConfiguration.update.mockResolvedValueOnce(
        {
          id: mockUser.sub,
          loginEmailAlert: true,
          loginPushAlert: true,
          transactionEmailAlert: false,
          transactionPushAlert: true,
        },
      );

      // Act
      const result = await userService.editNotificationPreference(
        mockUser.sub,
        data,
      );

      // Assert
      expect(
        MockPrismaService.userNotificationConfiguration.update,
      ).toBeCalled();
      expect(result).toEqual({ ...data, id: mockUser.sub });
    });
  });
});
