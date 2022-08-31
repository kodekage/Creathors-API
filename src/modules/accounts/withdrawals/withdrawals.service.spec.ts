import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PinoLogger } from 'nestjs-pino';
import { WithdrawalAccountDto } from 'src/dtos/account.dto';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { FlutterwaveRepository } from 'src/lib/repositories/paymentProviders/flutterwave/flutterwave.repository';
import {
  MockPaymentProvider,
  MockPinoLogger,
  MockPrismaService,
  mockUser,
  mockWithdrawalAccountResponse,
} from 'src/utils/testMocks';
import { WithdrawalAccountsService } from './withdrawals.service';

describe('WithdrawalAccountsService', () => {
  let withdrawalAccountsService: WithdrawalAccountsService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WithdrawalAccountsService,
        { provide: PrismaRepository, useValue: MockPrismaService },
        { provide: PinoLogger, useValue: MockPinoLogger },
        { provide: FlutterwaveRepository, useValue: MockPaymentProvider },
      ],
    }).compile();

    withdrawalAccountsService = module.get<WithdrawalAccountsService>(
      WithdrawalAccountsService,
    );
  });

  test('should be defined', () => {
    expect(withdrawalAccountsService).toBeDefined();
  });

  describe('addWithdrawalAccount', () => {
    test('should add a new withdrawal account for a valid user', async () => {
      // Arrange
      const body: WithdrawalAccountDto = {
        name: 'Prosper Opara',
        number: '0690000031',
        bankCode: '044',
        bankName: 'Access Bank',
        currencyId: '0d9af578-f8da-4480-9440-f3190a3a7f3b',
      };
      MockPrismaService.withdrawalAccount.create.mockResolvedValueOnce({
        ...mockWithdrawalAccountResponse,
        accountNumber: mockWithdrawalAccountResponse.number,
        accountName: mockWithdrawalAccountResponse.name,
      });

      // Act
      const result = await withdrawalAccountsService.addWithdrawalAccount(
        mockUser.sub,
        body,
      );

      // Arrange
      expect(MockPrismaService.withdrawalAccount.create).toBeCalled();
      expect(result).toEqual(mockWithdrawalAccountResponse);
    });

    test('should throw error when attempting to add already existing account number', async () => {
      // Arrange
      const body: WithdrawalAccountDto = {
        name: 'Prosper Opara',
        number: '0690000031',
        bankCode: '044',
        bankName: 'Access Bank',
        currencyId: '0d9af578-f8da-4480-9440-f3190a3a7f3b',
      };
      MockPrismaService.withdrawalAccount.create.mockRejectedValueOnce(
        new BadRequestException('Request body contains already existing data'),
      );

      // Act
      const result = withdrawalAccountsService.addWithdrawalAccount(
        mockUser.sub,
        body,
      );

      // Arrange
      expect(MockPrismaService.withdrawalAccount.create).toBeCalled();
      expect(result).rejects.toThrowError(
        'Request body contains already existing data',
      );
    });
  });

  describe('getWithdrawalAccounts', () => {
    test('should return list of user withrawal accounts', async () => {
      // Arrange
      MockPrismaService.withdrawalAccount.findMany.mockResolvedValueOnce([
        {
          ...mockWithdrawalAccountResponse,
          accountNumber: mockWithdrawalAccountResponse.number,
          accountName: mockWithdrawalAccountResponse.name,
        },
      ]);

      // Act
      const result = await withdrawalAccountsService.getWithdrawalAccounts(
        mockUser.sub,
      );

      // Assert
      expect(MockPrismaService.withdrawalAccount.findMany).toBeCalled();
      expect(result).toEqual([mockWithdrawalAccountResponse]);
    });
  });

  describe('removeWithdrawalAccount', () => {
    test('should remove user withrawal accounts for a valid user', async () => {
      // Arrange
      MockPrismaService.withdrawalAccount.delete.mockResolvedValueOnce({
        ...mockWithdrawalAccountResponse,
        accountNumber: mockWithdrawalAccountResponse.number,
        accountName: mockWithdrawalAccountResponse.name,
      });

      // Act
      const result = await withdrawalAccountsService.removeWithdrawalAccount(
        mockWithdrawalAccountResponse.id,
      );

      // Assert
      expect(MockPrismaService.withdrawalAccount.delete).toBeCalled();
      expect(result).toEqual(mockWithdrawalAccountResponse);
    });
  });

  describe('verifyWithdrawalAccount', () => {
    test('should successfully validate valid user withdrawal account', async () => {
      // Arrange
      const data = {
        accountNumber: '1234567890',
        bankCode: '046',
      };
      const response = {
        accountName: 'Prosper Opara',
        accountNumber: '1234567890',
      };
      MockPaymentProvider.verifyBankAccount.mockResolvedValueOnce(response);

      // Act
      const result = await withdrawalAccountsService.verifyWithdrawalAccount(
        data.accountNumber,
        data.bankCode,
      );

      // Assert
      expect(MockPaymentProvider.verifyBankAccount).toBeCalled();
      expect(result).toEqual(response);
    });

    test('should throw bad request for invalid user withdrawal account', async () => {
      // Arrange
      const data = {
        accountNumber: '',
        bankCode: '046',
      };
      MockPaymentProvider.verifyBankAccount.mockRejectedValueOnce(
        new BadRequestException(),
      );

      // Act
      const result = withdrawalAccountsService.verifyWithdrawalAccount(
        data.accountNumber,
        data.bankCode,
      );

      // Assert
      expect(MockPaymentProvider.verifyBankAccount).toBeCalled();
      expect(result).rejects.toThrowError();
    });
  });
});
