import { Test, TestingModule } from '@nestjs/testing';
import { PinoLogger } from 'nestjs-pino';
import { WithdrawalAccountDto } from 'src/dtos/account.dto';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { WithdrawalAccountResponse } from 'src/lib/responses/withdrawalAccount.response';
import {
  MockPinoLogger,
  MockPrismaService,
  mockUser,
} from 'src/utils/testMocks';
import { WithdrawalsController } from './withdrawals.controller';
import { WithdrawalsService } from './withdrawals.service';

describe('WithdrawalsController', () => {
  let withdrawalsController: WithdrawalsController;
  let withdrawalsService: WithdrawalsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WithdrawalsController],
      providers: [
        WithdrawalsService,
        { provide: PrismaRepository, useValue: MockPrismaService },
        { provide: PinoLogger, useValue: MockPinoLogger },
      ],
    }).compile();

    withdrawalsController = module.get<WithdrawalsController>(
      WithdrawalsController,
    );
    withdrawalsService = module.get<WithdrawalsService>(WithdrawalsService);
  });

  it('should be defined', () => {
    expect(withdrawalsController).toBeDefined();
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
      jest
        .spyOn(withdrawalsService, 'addWithdrawalAccount')
        .mockImplementationOnce(async () => expected);

      // Act
      const result = await withdrawalsController.addUserWithdrawalAccount(
        mockUser,
        body,
      );

      // Arrange
      expect(withdrawalsService.addWithdrawalAccount).toBeCalled();
      expect(result).toEqual(expected);
    });
  });
});
