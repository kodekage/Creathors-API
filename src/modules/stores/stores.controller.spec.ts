import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { CreateStoreDto } from 'src/dtos/stores.dto';
import { GoogleCloudStorageRepository } from 'src/lib/repositories/mediaProcessor/gcloudStorage.repository';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { CreateStoreResponse } from 'src/dtos/responses/stores.response';
import { Helpers } from 'src/lib/services/helpers';
import {
  MockPrismaService,
  MockHelpers,
  mockUser,
  MockMediaProcessor,
  MockConfigService,
} from 'src/utils/testMocks';
import { StoresController } from './stores.controller';
import { StoresService } from './stores.service';

describe('StoresController', () => {
  let storesController: StoresController;
  let storesService: StoresService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [StoresController],
      providers: [
        StoresService,
        { provide: PrismaRepository, useValue: MockPrismaService },
        { provide: Helpers, useValue: MockHelpers },
        { provide: GoogleCloudStorageRepository, useValue: MockMediaProcessor },
        { provide: ConfigService, useValue: MockConfigService },
      ],
    }).compile();

    storesController = module.get<StoresController>(StoresController);
    storesService = module.get<StoresService>(StoresService);
  });

  it('should be defined', () => {
    expect(storesController).toBeDefined();
    expect(storesService).toBeDefined();
  });

  describe('createUserStore', () => {
    test('should create user store', async () => {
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
      jest.spyOn(storesService, 'createStore').mockResolvedValueOnce({
        ...data,
        id: response.id,
        uniqueId: '12345',
        createdAt: response.createdAt,
        updatedAt: response.updatedAt,
      });

      // Act
      const result = await storesController.createUserStore(mockUser, data);

      // Assert
      expect(storesService.createStore).toBeCalled();
      expect(result).toStrictEqual(response);
    });
  });
});
