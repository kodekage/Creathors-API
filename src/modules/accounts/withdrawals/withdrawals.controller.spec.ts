import { Test, TestingModule } from '@nestjs/testing';
import { PinoLogger } from 'nestjs-pino';
import {
  RemoveWithdrawalAccountDto,
  VerifyWithdrawalAccountDto,
  WithdrawalAccountDto,
} from 'src/dtos/account.dto';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { FlutterwaveRepository } from 'src/lib/repositories/paymentProviders/flutterwave/flutterwave.repository';
import {
  MockPaymentProvider,
  MockPinoLogger,
  MockPrismaService,
  mockUser,
  mockWithdrawalAccountResponse,
} from 'src/utils/testMocks';
import { WithdrawalAccountsController } from './withdrawal.controller';
import { WithdrawalAccountsService } from './withdrawals.service';

describe('WithdrawalAccountsController', () => {
  let withdrawalAccountsController: WithdrawalAccountsController;
  let withdrawalAccountsService: WithdrawalAccountsService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [WithdrawalAccountsController],
      providers: [
        WithdrawalAccountsService,
        { provide: PrismaRepository, useValue: MockPrismaService },
        { provide: PinoLogger, useValue: MockPinoLogger },
        { provide: FlutterwaveRepository, useValue: MockPaymentProvider },
      ],
    }).compile();

    withdrawalAccountsController = module.get<WithdrawalAccountsController>(
      WithdrawalAccountsController,
    );
    withdrawalAccountsService = module.get<WithdrawalAccountsService>(
      WithdrawalAccountsService,
    );
  });

  it('should be defined', () => {
    expect(withdrawalAccountsController).toBeDefined();
  });

  describe('addUserWithdrawalAccount', () => {
    test('should add a new withdrawal account for a valid user', async () => {
      // Arrange
      const body: WithdrawalAccountDto = {
        name: 'Prosper Opara',
        number: '0690000031',
        bankCode: '044',
        bankName: 'Access Bank',
        currencyId: '0d9af578-f8da-4480-9440-f3190a3a7f3b',
      };

      jest
        .spyOn(withdrawalAccountsService, 'addWithdrawalAccount')
        .mockImplementationOnce(async () => mockWithdrawalAccountResponse);

      // Act
      const result =
        await withdrawalAccountsController.addUserWithdrawalAccount(
          mockUser,
          body,
        );

      // Arrange
      expect(withdrawalAccountsService.addWithdrawalAccount).toBeCalled();
      expect(result).toEqual(mockWithdrawalAccountResponse);
    });
  });

  describe('getUserWithdrawalAccounts', () => {
    test('should list of user withdrawal accounts', async () => {
      // Arrange
      jest
        .spyOn(withdrawalAccountsService, 'getWithdrawalAccounts')
        .mockImplementationOnce(async () => [mockWithdrawalAccountResponse]);

      // Act
      const result =
        await withdrawalAccountsController.getUserWithdrawalAccounts(mockUser);

      // Arrange
      expect(withdrawalAccountsService.getWithdrawalAccounts).toBeCalled();
      expect(result).toStrictEqual([mockWithdrawalAccountResponse]);
    });
  });

  describe('removeUserWithdrawalAccount', () => {
    test('should remove user withrawal accounts for a valid user', async () => {
      // Arrange
      const params: RemoveWithdrawalAccountDto = {
        id: mockWithdrawalAccountResponse.id,
      };
      jest
        .spyOn(withdrawalAccountsService, 'removeWithdrawalAccount')
        .mockImplementationOnce(async () => mockWithdrawalAccountResponse);

      // Act
      const result =
        await withdrawalAccountsController.removeUserWithdrawalAccount(params);

      // Assert
      expect(withdrawalAccountsService.removeWithdrawalAccount).toBeCalled();
      expect(result).toEqual(mockWithdrawalAccountResponse);
    });
  });

  describe('verifyUserWithdrawalAccount', () => {
    test('should successfully validate valid user withdrawal account', async () => {
      // Arrange
      const data: VerifyWithdrawalAccountDto = {
        accountNumber: '1234567890',
        bankCode: '046',
      };
      const response = {
        accountName: 'Prosper Opara',
        accountNumber: '1234567890',
      };
      jest
        .spyOn(withdrawalAccountsService, 'verifyWithdrawalAccount')
        .mockResolvedValueOnce(response);

      // Act
      const result =
        await withdrawalAccountsController.verifyUserWithdrawalAccount(data);

      // Assert
      expect(withdrawalAccountsService.verifyWithdrawalAccount).toBeCalled();
      expect(result).toEqual(response);
    });
  });
});
