import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PinoLogger } from 'nestjs-pino';
import { WithdrawalAccountDto } from 'src/dtos/account.dto';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { WithdrawalAccountResponse } from 'src/lib/responses/withdrawalAccount.response';
import { MockPinoLogger, MockPrismaService, mockUser } from 'src/utils/testMocks';
import { WithdrawalsService } from './withdrawals.service';

describe('WithdrawalsService', () => {
  let withdrawalService: WithdrawalsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WithdrawalsService,
        { provide: PrismaRepository, useValue: MockPrismaService },
        { provide: PinoLogger, useValue: MockPinoLogger },
      ],
    }).compile();

    withdrawalService = module.get<WithdrawalsService>(WithdrawalsService);
  });

  it('should be defined', () => {
    expect(withdrawalService).toBeDefined();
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
      const expected: WithdrawalAccountResponse = {
        id: mockUser.sub,
        name: 'Prosper Opara',
        number: '0690000031',
        bankCode: '044',
        bankName: 'Access Bank',
        currency: {
          code: 'NGN',
          symbol: 'NGN',
        },
      };
      MockPrismaService.withdrawalAccount.create.mockResolvedValueOnce({ ...expected, accountNumber: expected.number, accountName: expected.name });

      // Act
      const result = await withdrawalService.addWithdrawalAccount(mockUser.sub, body);

      // Arrange
      expect(MockPrismaService.withdrawalAccount.create).toBeCalled();
      expect(result).toEqual(expected);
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
      MockPrismaService.withdrawalAccount.create.mockRejectedValueOnce(new BadRequestException('Request body contains already existing data'),);

      // Act
      const result = withdrawalService.addWithdrawalAccount(mockUser.sub, body);

      // Arrange
      expect(MockPrismaService.withdrawalAccount.create).toBeCalled();
      expect(result).rejects.toThrowError('Request body contains already existing data')
    });
  });
});
