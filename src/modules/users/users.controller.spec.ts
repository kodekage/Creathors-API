import { Test, TestingModule } from '@nestjs/testing';
import {
  ChangePasswordSecuritySettingsDto,
  EditUserInformationDto,
} from 'src/dtos/users.dto';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { UserInformationResponse } from 'src/lib/responses/users.response';
import { DecodedJwt } from 'src/types/auth';
import { MockPrismaService } from 'src/utils/testMocks';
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
      jest
        .spyOn(usersService, 'editUserInformation')
        .mockResolvedValueOnce(editData);

      // Act
      const result = await usersController.editUserInformation(user, editData);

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
});
