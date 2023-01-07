import { Test, TestingModule } from '@nestjs/testing';
import { PaymentHandlerFactory } from 'src/factories/paymentHandler';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { SupportedBanksResponse } from 'src/dtos/responses/paymentProviders.response';
import { CurrencyResponse } from 'src/dtos/responses/resources.response';
import {
  MockPaymentHandlerFactory,
  MockPaymentProvider,
  MockPrismaService,
} from 'src/utils/testMocks';
import { ResourcesService } from './resources.service';

describe('ResourcesService', () => {
  let resourcesService: ResourcesService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResourcesService,
        { provide: PrismaRepository, useValue: MockPrismaService },
        {
          provide: PaymentHandlerFactory,
          useClass: MockPaymentHandlerFactory,
        },
      ],
    }).compile();

    resourcesService = module.get<ResourcesService>(ResourcesService);
  });

  it('should be defined', () => {
    expect(resourcesService).toBeDefined();
  });

  describe('getActiveCurrencies', () => {
    test('should return list of active currencies', async () => {
      // Arrange
      const data: CurrencyResponse[] = [
        { id: 'xxx-xxx-xxxx-xxx', code: 'KES' },
        { id: '111-xxx-xxxx-111', code: 'NGN' },
      ];
      MockPrismaService.currency.findMany.mockResolvedValueOnce(data);

      // Act
      const result = await resourcesService.getActiveCurrencies();

      // Assert
      expect(MockPrismaService.currency.findMany).toBeCalled();
      expect(result).toEqual(data);
    });
  });

  describe('getSupportedBanks', () => {
    test('should return list of supported banks', async () => {
      // Arrange
      const data: SupportedBanksResponse[] = [
        { id: 'xxx-xxx-xxxx-xxx', code: '441', name: 'Access Bank' },
        { id: '111-xxx-xxxx-111', code: '219', name: 'Unkonwn Bank' },
      ];

      MockPaymentProvider.getSupportedBanks.mockResolvedValue(data);

      // Act
      const result = await resourcesService.getSupportedBanks('NG');

      // Assert
      expect(MockPaymentProvider.getSupportedBanks).toBeCalled();
      expect(result).toEqual(data);
    });
  });
});
