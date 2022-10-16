import { Test, TestingModule } from '@nestjs/testing';
import { Prisma } from '@prisma/client';
import { PinoLogger } from 'nestjs-pino';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { Helpers } from 'src/lib/services/helpers';
import {
  MockHelpers,
  MockPinoLogger,
  MockPrismaService,
} from 'src/utils/testMocks';
import { WalletsService } from './wallets.service';

describe('WalletsService', () => {
  let walletService: WalletsService;
  const userId = '7347b8e0-e3ee-45d4-943c-236925fb8d56';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WalletsService,
        { provide: PrismaRepository, useValue: MockPrismaService },
        { provide: PinoLogger, useValue: MockPinoLogger },
        { provide: Helpers, useValue: MockHelpers },
      ],
    }).compile();

    walletService = module.get<WalletsService>(WalletsService);
  });

  it('should be defined', () => {
    expect(walletService).toBeDefined();
  });

  describe('getWallets', () => {
    test('should return list of wallets for a user', async () => {
      // Arrange
      MockPrismaService.userWallet.findMany.mockResolvedValueOnce([
        {
          id: '7347b8e0-e3ee-45d4-943c-236925fb8d56',
          walletType: { name: 'TipsWallet' },
          balance: new Prisma.Decimal(100),
          pendingBalance: new Prisma.Decimal(100),
          currency: { code: 'NGN' },
        },
      ]);

      // Act
      const result = await walletService.getWallets(userId);

      // Assert
      expect(MockPrismaService.userWallet.findMany).toBeCalled();
      expect(result).toStrictEqual([
        {
          id: '7347b8e0-e3ee-45d4-943c-236925fb8d56',
          walletType: 'TipsWallet',
          available: { amount: 100, currency: 'NGN' },
          pending: { amount: 100, currency: 'NGN' },
        },
      ]);
    });
  });
});
