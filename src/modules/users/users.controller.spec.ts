import { Test, TestingModule } from '@nestjs/testing';
import {
  ChangePasswordSecuritySettingsDto,
  EditUserInformationDto,
  EditUserNotificationPreferenceDto,
  UserNotificationPreferenceDto,
} from 'src/dtos/users.dto';
import { GoogleCloudStorageRepository } from 'src/lib/repositories/mediaProcessor/gcloudStorage.repository';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { UserInformationResponse } from 'src/dtos/responses/users.response';
import { DecodedJwt } from 'src/types/auth';
import {
  MockMediaProcessor,
  MockPrismaService,
  mockUser,
} from 'src/utils/testMocks';
import { Readable } from 'stream';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

describe('UsersController', () => {
  let usersController: UsersController;
  let usersService: UsersService;

  const user: DecodedJwt = {
    sub: 'c4ae9199-2c5b-4d53-94dd-47855995e261',
    jti: 'c4ae9199-2c5b-4d53-94dd-47855995e261',
    exp: 123456789,
    iat: 123456709,
    email: 'test@test.test',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        UsersService,
        { provide: PrismaRepository, useValue: MockPrismaService },
        { provide: GoogleCloudStorageRepository, useValue: MockMediaProcessor },
      ],
    }).compile();

    usersController = module.get<UsersController>(UsersController);
    usersService = module.get<UsersService>(UsersService);
  });

  test('should be defined', () => {
    expect(usersController).toBeDefined();
  });

  describe('getUserInformation', () => {
    test('should be defined', () => {
      expect(usersController.getUserInformation).toBeDefined();
    });

    test('should return user account information', async () => {
      // Arrange
      const expected: UserInformationResponse = {
        id: 'c4ae9199-2c5b-4d53-94dd-47855995e261',
        firstName: 'Prosper',
        lastName: 'Opara',
        email: 'test@test.test',
        phoneNumber: '08100724509',
        userName: 'test',
        isEmailVerified: true,
        profilePictureUrl: 'https://example.com/exampl.png',
      };
      jest
        .spyOn(usersService, 'getUserInformation')
        .mockImplementationOnce(async () => expected);

      // Act
      const result = await usersController.getUserInformation(user);

      // Assert
      expect(usersService.getUserInformation).toBeCalled();
      expect(result).toBe(expected);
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
      jest
        .spyOn(usersService, 'editUserInformation')
        .mockResolvedValueOnce(editData);

      // Act
      const result = await usersController.editUserInformation(
        user,
        editData,
        file,
      );

      // Assert
      expect(usersService.editUserInformation).toBeCalled();
      expect(result).toStrictEqual(editData);
    });
  });

  describe('changeUserPasswordSecuitySetting', () => {
    test('should change user password', async () => {
      // Arrange
      const body: ChangePasswordSecuritySettingsDto = {
        currentPassword: 'test',
        newPassword: 'testing',
        confirmNewPassword: 'testing',
      };
      jest
        .spyOn(usersService, 'changeUserPassword')
        .mockResolvedValueOnce(null);

      // Act
      const result = await usersController.changeUserPasswordSecuritySetting(
        user,
        body,
      );

      // Assert
      expect(usersService.changeUserPassword).toBeCalled();
      expect(result).toBeNull();
    });
  });

  describe('getUserNotificationPreference', () => {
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
      jest
        .spyOn(usersService, 'getNotificationPreference')
        .mockResolvedValueOnce({
          id: 'c4ae9199-2c5b-4d53-94dd-47855995e261',
          login: {
            email: true,
            push: true,
          },
          transaction: {
            email: false,
            push: true,
          },
        });

      // Act
      const result = await usersController.getUserNotificationPreference(
        mockUser,
      );

      // Assert
      expect(usersService.getNotificationPreference).toBeCalled();
      expect(result).toEqual(expected);
    });
  });

  describe('editUserNotificationPreference', () => {
    test('should return updated user notification preference', async () => {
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
      jest
        .spyOn(usersService, 'editNotificationPreference')
        .mockResolvedValueOnce({
          id: 'c4ae9199-2c5b-4d53-94dd-47855995e261',
          login: {
            email: true,
            push: true,
          },
          transaction: {
            email: false,
            push: true,
          },
        });

      // Act
      const result = await usersController.editUserNotificationPreference(
        mockUser,
        data,
      );

      // Assert
      expect(usersService.editNotificationPreference).toBeCalled();
      expect(result).toEqual({ id: mockUser.sub, ...data });
    });
  });
});
