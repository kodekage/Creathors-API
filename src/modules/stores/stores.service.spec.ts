import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { CreateStoreDto } from 'src/dtos/stores.dto';
import { GoogleCloudStorageRepository } from 'src/lib/repositories/mediaProcessor/gcloudStorage.repository';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { CreateStoreResponse } from 'src/dtos/responses/stores.response';
import { Helpers } from 'src/lib/services/helpers';
import {
  MockConfigService,
  MockHelpers,
  MockMediaProcessor,
  MockPrismaService,
  mockUser,
} from 'src/utils/testMocks';
import { StoresService } from './stores.service';

describe('StoresService', () => {
  let storesService: StoresService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StoresService,
        { provide: PrismaRepository, useValue: MockPrismaService },
        { provide: Helpers, useValue: MockHelpers },
        { provide: GoogleCloudStorageRepository, useValue: MockMediaProcessor },
        { provide: ConfigService, useValue: MockConfigService },
      ],
    }).compile();

    storesService = module.get<StoresService>(StoresService);
  });

  it('should be defined', () => {
    expect(storesService).toBeDefined();
  });

  describe('createStore', () => {
    test('should create a new store', async () => {
      // Arrange
      const data: CreateStoreDto = {
        name: 'Creathors Store',
        description: 'creathors store',
        currencyId: mockUser.sub,
      };
      const response: CreateStoreResponse = {
        id: mockUser.sub,
        name: data.name,
        description: data.description,
        currencyId: data.currencyId,
        createdAt: new Date('2022-10-06 07:57:56.81'),
        updatedAt: new Date('2022-10-06 07:57:56.81'),
        uniqueId: '12345',
      };
      MockPrismaService.store.create.mockResolvedValueOnce({
        ...data,
        id: response.id,
        uniqueId: '12345',
        createdAt: response.createdAt,
        updatedAt: response.updatedAt,
      });

      // Act
      const result = await storesService.createStore(mockUser.sub, data);

      // Assert
      expect(MockPrismaService.store.create).toBeCalled();
      expect(result).toStrictEqual(response);
    });
  });
});
