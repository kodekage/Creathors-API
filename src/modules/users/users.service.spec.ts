import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { EditUserInformationDto } from 'src/dtos/users.dto';
import { UserInformationResponse } from 'src/lib/responses/users.response';
import { PrismaService } from 'src/lib/services/prisma.service';
import { MockPrismaService } from 'src/utils/testMocks';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let userService: UsersService;
  const userId: string = 'c4ae9199-2c5b-4d53-94dd-47855995e261';

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: PrismaService, useValue: MockPrismaService },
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
      };
      MockPrismaService.user.update.mockResolvedValueOnce(editData);

      // Act
      const result = await userService.editUserInformation(userId, editData);

      // Assert
      expect(MockPrismaService.user.update).toBeCalled();
      expect(result).toStrictEqual(editData);
    });
  });
});
