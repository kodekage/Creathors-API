import { Test, TestingModule } from '@nestjs/testing';
import { PinoLogger } from 'nestjs-pino';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { Helpers } from 'src/lib/services/helpers';
import {
  MockHelpers,
  MockPinoLogger,
  MockPrismaService,
  mockUser,
} from 'src/utils/testMocks';
import { WalletsController } from './wallets.controller';
import { WalletsService } from './wallets.service';

describe('WalletsController', () => {
  let walletsController: WalletsController;
  let walletsService: WalletsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WalletsController],
      providers: [
        WalletsService,
        { provide: PrismaRepository, useValue: MockPrismaService },
        { provide: PinoLogger, useValue: MockPinoLogger },
        { provide: Helpers, useValue: MockHelpers },
      ],
    }).compile();

    walletsController = module.get<WalletsController>(WalletsController);
    walletsService = module.get<WalletsService>(WalletsService);
  });

  it('should be defined', () => {
    expect(walletsController).toBeDefined();
  });

  describe('getUserWallets', () => {
    test('should return list of wallets for a user', async () => {
      // Arrange
      jest.spyOn(walletsService, 'getWallets').mockResolvedValueOnce([
        {
          id: '7347b8e0-e3ee-45d4-943c-236925fb8d56',
          walletType: 'TipsWallet',
          available: { amount: 100, currency: 'NGN' },
          pending: { amount: 100, currency: 'NGN' },
        },
      ]);

      // Act
      const result = await walletsController.getUserWallets(mockUser);

      // Assert
      expect(walletsService.getWallets).toBeCalled();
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
