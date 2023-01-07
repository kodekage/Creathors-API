import { Test, TestingModule } from '@nestjs/testing';
import {
  CreateTipLinkDto,
  TipLinkIdDto,
  TipLinksFilterDto,
  VerifyTipLinkDto,
} from 'src/dtos/tips.dto';
import { Helpers } from 'src/lib/services/helpers';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import {
  CreateTipLinkResponse,
  TipLink,
  TipLinkDetailsResponse,
  TipLinkPreview,
  TipLinkTransaction,
  VerifiyTipLinkResponse,
} from 'src/dtos/responses/tips.response';
import {
  MockHelpers,
  MockMixPanelRepository,
  MockPrismaService,
  mockUser,
} from 'src/utils/testMocks';
import { TipsController } from './tips.controller';
import { TipsService } from './tips.service';
import { Status } from '@prisma/client';
import { PaginationResponse } from 'src/dtos/responses/pagination.response';
import { MixpanelRepository } from 'src/lib/repositories/metrics/mixpanel.repository';

describe('TipsController', () => {
  let tipsController: TipsController;
  let tipsService: TipsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TipsController],
      providers: [
        TipsService,
        { provide: PrismaRepository, useValue: MockPrismaService },
        { provide: Helpers, useValue: MockHelpers },
        { provide: MixpanelRepository, useValue: MockMixPanelRepository },
      ],
    }).compile();

    tipsController = module.get<TipsController>(TipsController);
    tipsService = module.get<TipsService>(TipsService);
  });

  it('should be defined', () => {
    expect(tipsController).toBeDefined();
  });

  describe('createUserTipLink', () => {
    test('should add a new tip link for a valid user', async () => {
      // Arrange
      const body: CreateTipLinkDto = {
        name: 'Buy Me Beer',
        description: 'link for receiving payments',
        currencyId: mockUser.jti,
      };
      const response: CreateTipLinkResponse = {
        id: mockUser.sub,
        name: 'Buy Me Beer',
        slug: 'buy-me-beer',
        description: 'link for receiving payments',
      };
      jest.spyOn(tipsService, 'createTipLink').mockResolvedValueOnce(response);

      // Act
      const result = await tipsController.createUserTipLink(mockUser, body);

      // Arrange
      expect(tipsService.createTipLink).toBeCalled();
      expect(result).toEqual(response);
    });
  });

  describe('editUserTipLink', () => {
    test('should edit existing tip link for a valid user', async () => {
      // Arrange
      const param: TipLinkIdDto = {
        id: mockUser.sub,
      };
      const body: CreateTipLinkDto = {
        name: 'Buy Me Beer',
        description: 'link for receiving payments',
        currencyId: mockUser.jti,
      };
      const response: CreateTipLinkResponse = {
        id: mockUser.sub,
        name: 'Buy Me Beer',
        slug: 'buy-me-beer',
        description: 'link for receiving payments',
      };
      jest.spyOn(tipsService, 'editTipLink').mockResolvedValueOnce(response);

      // Act
      const result = await tipsController.editUserTipLink(
        mockUser,
        param,
        body,
      );

      // Arrange
      expect(tipsService.editTipLink).toBeCalled();
      expect(result).toEqual(response);
    });
  });

  describe('disableUserTipLink', () => {
    test('should disable valid active link', async () => {
      // Arrange
      const param: TipLinkIdDto = {
        id: mockUser.sub,
      };
      jest.spyOn(tipsService, 'disableTipLink').mockResolvedValueOnce(null);

      // Act
      const result = await tipsController.disableUserTipLink(param);

      // Assert
      expect(tipsService.disableTipLink).toBeCalled();
      expect(result).toBe(null);
    });
  });

  describe('endableUserTipLink', () => {
    test('should enable inactive valid link', async () => {
      // Arrange
      const param: TipLinkIdDto = {
        id: mockUser.sub,
      };
      jest.spyOn(tipsService, 'enableTipLink').mockResolvedValueOnce(null);

      // Act
      const result = await tipsController.enableUserTipLink(param);

      // Assert
      expect(tipsService.enableTipLink).toBeCalled();
      expect(result).toBe(null);
    });
  });

  describe('getUserTipLinkDetail', () => {
    test('should return link detail', async () => {
      // Arrange
      const param: TipLinkIdDto = {
        id: mockUser.sub,
      };
      const response: TipLinkDetailsResponse = {
        id: param.id,
        name: 'Buy Me Beer',
        slug: 'buy-me-beer',
        description: 'link for receiving payments',
        totalTips: 100,
        income: {
          amount: 50000.3456,
          currency: 'NGN',
        },
        status: Status.ENABLED,
      };
      jest.spyOn(tipsService, 'getTipLinkDetail').mockResolvedValueOnce({
        ...response,
      });

      // Act
      const result = await tipsController.getUserTipLinkDetail(param);

      // Assert
      expect(tipsService.getTipLinkDetail).toBeCalled();
      expect(result).toEqual(response);
    });
  });

  describe('getTipLinks', () => {
    test('should return a list of user tip links', async () => {
      // Arrange
      const filters: TipLinksFilterDto = {};
      const response: PaginationResponse<TipLink[]> = {
        data: [
          {
            id: mockUser.sub,
            name: 'Buy Me Beer',
            totalTips: 100,
            income: {
              amount: 50000.0,
              currency: 'NGN',
            },
            status: Status.ENABLED,
            createdAt: new Date('2022-08-30 17:55:51.665'),
          },
        ],
        count: 1,
      };
      jest.spyOn(tipsService, 'getTipLinks').mockResolvedValueOnce(response);

      // Act
      const result = await tipsController.getUserTipLinks(mockUser, filters);

      // Assert
      expect(tipsService.getTipLinks).toBeCalled();
      expect(result).toStrictEqual(response);
    });
  });

  describe('getTipLinkTransactions', () => {
    test('should return tip link transactions', async () => {
      // Arrange
      const param: TipLinkIdDto = {
        id: mockUser.sub,
      };
      const filters: TipLinksFilterDto = {};
      const response: PaginationResponse<TipLinkTransaction[]> = {
        data: [
          {
            id: param.id,
            payment: {
              amount: 50000,
              currency: 'NGN',
            },
            tipperName: 'Daniel Moses',
            transactionReference: 'Tips_xfe25364840xdfifbn',
            createdAt: new Date('2022-08-31T10:43:10.972Z'),
          },
        ],
        count: 1,
      };
      jest
        .spyOn(tipsService, 'getTipLinkTransactions')
        .mockResolvedValueOnce(response);

      // Act
      const result = await tipsController.getTipLinkTransactions(
        param,
        filters,
      );

      // Assert
      expect(tipsService.getTipLinkTransactions).toBeCalled();
      expect(result).toStrictEqual(response);
    });
  });

  describe('getUserTipLinkPreview', () => {
    test('should return user tip link preview data', async () => {
      // Arrange
      const param: TipLinkIdDto = {
        id: mockUser.sub,
      };
      const response: TipLinkPreview = {
        name: 'Buy Me Beer',
        description: 'link for buying prosper beer',
        userName: 'kodekage',
        currency: 'NGN',
      };
      jest
        .spyOn(tipsService, 'getTipLinkPreview')
        .mockResolvedValueOnce(response);

      // Act
      const result = await tipsController.getUserTipLinkPreview(param);

      // Assert
      expect(tipsService.getTipLinkPreview).toBeCalled();
      expect(result).toStrictEqual(response);
    });
  });

  describe('verifyUserTipLink', () => {
    test('should return tip link detail for customers', async () => {
      // Arrange
      const body: VerifyTipLinkDto = {
        userName: 'kodekage',
        linkSlug: 'buy-me-beer',
      };
      const response: VerifiyTipLinkResponse = {
        id: '123456',
        name: 'Buy Me Beer',
        userName: 'kodekage',
        currencyId: '12345',
        description: 'link for buying prosper beer',
        userFullName: 'Prosper Opara',
        userProfileUrl: 'example.com',
      };
      jest.spyOn(tipsService, 'verifyTipLink').mockResolvedValueOnce(response);

      // Act
      const result = await tipsController.verifyUserTipLink(body);

      // Assert
      expect(tipsService.verifyTipLink).toBeCalled();
      expect(result).toStrictEqual(response);
    });
  });
});
