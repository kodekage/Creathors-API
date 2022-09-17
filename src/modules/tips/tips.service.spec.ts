import { Test, TestingModule } from '@nestjs/testing';
import { CreateTipLinkDto, EditTipLinkDto } from 'src/dtos/tips.dto';
import { Helpers } from 'src/lib/services/helpers';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import {
  CreateTipLinkResponse,
  TipLink,
  TipLinkDetailsResponse,
  TipLinkPreview,
  TipLinkTransaction,
  VerifiyTipLinkResponse,
} from 'src/lib/responses/tips.response';
import { MockHelpers, MockPrismaService, mockUser } from 'src/utils/testMocks';
import { TipsService } from './tips.service';
import { BadRequestException } from '@nestjs/common';
import { Prisma, Status } from '@prisma/client';
import { PaginationResponse } from 'src/lib/responses/pagination.response';

describe('TipsService', () => {
  let tipService: TipsService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TipsService,
        { provide: PrismaRepository, useValue: MockPrismaService },
        { provide: Helpers, useValue: MockHelpers },
      ],
    }).compile();

    tipService = module.get<TipsService>(TipsService);
  });

  it('should be defined', () => {
    expect(tipService).toBeDefined();
  });

  describe('createTipLink', () => {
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
      MockPrismaService.userTipLink.findFirst.mockResolvedValueOnce(undefined);
      MockPrismaService.tipLink.create.mockResolvedValueOnce({
        ...response,
        title: response.name,
      });

      // Act
      const result = await tipService.createTipLink(mockUser.sub, body);

      // Arrange
      expect(MockPrismaService.userTipLink.findFirst).toBeCalled();
      expect(MockPrismaService.tipLink.create).toBeCalled();
      expect(result).toEqual(response);
    });

    test('should throw error when attempting to create a link using already existing link for user', async () => {
      // Arrange
      const body: CreateTipLinkDto = {
        name: 'Buy Me Beer',
        description: 'link for receiving payments',
        currencyId: mockUser.jti,
      };
      MockPrismaService.userTipLink.findFirst.mockResolvedValueOnce({});

      // Act
      const result = tipService.createTipLink(mockUser.sub, body);

      // Arrange
      expect(MockPrismaService.userTipLink.findFirst).toBeCalled();
      expect(MockPrismaService.tipLink.create).not.toBeCalled();
      expect(result).rejects.toThrowError('You already have this link');
    });
  });

  describe('editTipLink', () => {
    test('should edit link details for requests with correct link id and payload for non existent links', async () => {
      // Arrange
      const body: EditTipLinkDto = {
        id: mockUser.sub,
        name: 'Buy Me Beer',
        description: 'link for receiving payments',
      };
      const response: CreateTipLinkResponse = {
        id: mockUser.sub,
        name: 'Buy Me Beer',
        slug: 'buy-me-beer',
        description: 'link for receiving payments',
      };
      MockPrismaService.userTipLink.findFirst.mockResolvedValueOnce(undefined);
      MockPrismaService.tipLink.update.mockResolvedValueOnce({
        ...response,
        title: response.name,
      });

      // Act
      const result = await tipService.editTipLink(mockUser.sub, body);

      // Arrange
      expect(MockPrismaService.userTipLink.findFirst).toBeCalled();
      expect(MockPrismaService.tipLink.update).toBeCalled();
      expect(result).toEqual(response);
    });

    test('should throw error when trying to edit link with already existing link data', async () => {
      // Arrange
      const body: EditTipLinkDto = {
        id: mockUser.sub,
        name: 'Buy Me Beer',
        description: 'link for receiving payments',
      };
      const response: CreateTipLinkResponse = {
        id: mockUser.sub,
        name: 'Buy Me Beer',
        slug: 'buy-me-beer',
        description: 'link for receiving payments',
      };
      MockPrismaService.userTipLink.findFirst.mockResolvedValueOnce({});
      MockPrismaService.tipLink.update.mockResolvedValueOnce({
        ...response,
        title: response.name,
      });

      // Act
      const result = tipService.editTipLink(mockUser.sub, body);

      // Arrange
      expect(MockPrismaService.userTipLink.findFirst).toBeCalled();
      expect(MockPrismaService.tipLink.update).not.toBeCalled();
      expect(result).rejects.toThrowError('You already have this link');
    });
  });

  describe('disableTipLink', () => {
    test('should disable active link', async () => {
      // Arrange
      const linkId: string = mockUser.sub;
      MockPrismaService.tipLink.update.mockResolvedValue({
        id: mockUser.sub,
        name: 'Buy Me Beer',
        slug: 'buy-me-beer',
        description: 'link for receiving payments',
      });

      // Act
      const result = await tipService.disableTipLink(linkId);

      // Assert
      expect(MockPrismaService.tipLink.update).toBeCalled();
      expect(result).toBe(null);
    });

    test('should throw error for request to disable invalid link', async () => {
      // Arrange
      const linkId: string = mockUser.sub;
      MockPrismaService.tipLink.update.mockRejectedValueOnce(
        new BadRequestException('Record to update not found'),
      );

      // Act
      const result = tipService.disableTipLink(linkId);

      // Assert
      expect(MockPrismaService.tipLink.update).toBeCalled();
      expect(result).rejects.toThrowError();
    });
  });

  describe('enableTipLink', () => {
    test('should enable inactive link', async () => {
      // Arrange
      const linkId: string = mockUser.sub;
      MockPrismaService.tipLink.update.mockResolvedValue({
        id: mockUser.sub,
        name: 'Buy Me Beer',
        slug: 'buy-me-beer',
        description: 'link for receiving payments',
      });

      // Act
      const result = await tipService.enableTipLink(linkId);

      // Assert
      expect(MockPrismaService.tipLink.update).toBeCalled();
      expect(result).toBe(null);
    });

    test('should throw error for request to enable invalid link', async () => {
      // Arrange
      const linkId: string = mockUser.sub;
      MockPrismaService.tipLink.update.mockRejectedValueOnce(
        new BadRequestException('Record to update not found'),
      );

      // Act
      const result = tipService.disableTipLink(linkId);

      // Assert
      expect(MockPrismaService.tipLink.update).toBeCalled();
      expect(result).rejects.toThrowError();
    });
  });

  describe('getTipLinkDetail', () => {
    test('should return link detail', async () => {
      // Arrange
      const linkId = mockUser.jti;
      const response: TipLinkDetailsResponse = {
        id: linkId,
        name: 'Buy Me Beer',
        slug: 'buy-me-beer',
        description: 'link for receiving payments',
        totalTips: 100,
        income: {
          amount: 50000.0,
          currency: 'NGN',
        },
        status: Status.ENABLED,
      };
      MockPrismaService.userTipLink.findFirst.mockResolvedValueOnce({
        ...response,
        income: new Prisma.Decimal(response.income.amount),
        tipLink: {
          ...response,
          title: response.name,
        },
        currency: {
          code: 'NGN',
        },
      });

      // Act
      const result = await tipService.getTipLinkDetail(linkId);

      // Assert
      expect(MockPrismaService.userTipLink.findFirst).toBeCalled();
      expect(result).toEqual(response);
    });

    test('should throw error for request to get invalid link', async () => {
      // Arrange
      const linkId: string = mockUser.sub;
      MockPrismaService.userTipLink.findFirst.mockRejectedValueOnce(
        new BadRequestException('Record not found'),
      );

      // Act
      const result = tipService.getTipLinkDetail(linkId);

      // Assert
      expect(MockPrismaService.userTipLink.findFirst).toBeCalled();
      expect(result).rejects.toThrowError();
    });

    test('should throw error for request to get details for links without tips data', async () => {
      // Arrange
      const linkId: string = mockUser.sub;
      MockPrismaService.userTipLink.findFirst.mockResolvedValueOnce(null);

      // Act
      const result = tipService.getTipLinkDetail(linkId);

      // Assert
      expect(MockPrismaService.userTipLink.findFirst).toBeCalled();
      expect(result).rejects.toThrowError();
    });

    test('should return null value for user tip links with no currency', async () => {
      // Arrange
      const linkId = mockUser.jti;
      const response: TipLinkDetailsResponse = {
        id: linkId,
        name: 'Buy Me Beer',
        slug: 'buy-me-beer',
        description: 'link for receiving payments',
        totalTips: 100,
        income: {
          amount: 5000,
          currency: undefined,
        },
        status: Status.DISABLED,
      };
      MockPrismaService.userTipLink.findFirst.mockResolvedValueOnce({
        ...response,
        income: new Prisma.Decimal(response.income.amount),
        tipLink: {
          ...response,
          title: response.name,
        },
      });

      // Act
      const result = await tipService.getTipLinkDetail(linkId);

      // Assert
      expect(MockPrismaService.userTipLink.findFirst).toBeCalled();
      expect(result).toEqual(response);
    });
  });

  describe('getTipLinks', () => {
    test('should return user tips links when filter options is not passed', async () => {
      // Arrange
      const userId = mockUser.sub;
      const response: PaginationResponse<TipLink[]> = {
        data: [
          {
            id: userId,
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
      MockPrismaService.$transaction.mockResolvedValueOnce([
        1,
        [
          {
            ...response.data[0],
            income: new Prisma.Decimal(response.data[0].income.amount),
            tipLink: {
              ...response.data[0],
              title: response.data[0].name,
              slug: 'buy-me-beer',
              status: response.data[0].status,
              createdAt: response.data[0].createdAt,
            },
            currency: {
              code: 'NGN',
            },
          },
        ],
      ]);

      // Act
      const result = await tipService.getTipLinks(userId, {
        search: 'search',
        status: 'ENABLED',
      });

      // Assert
      expect(MockPrismaService.userTipLink.findMany).toBeCalled();
      expect(MockPrismaService.userTipLink.count).toBeCalled();
      expect(MockPrismaService.$transaction).toBeCalled();
      expect(result).toStrictEqual(response);
    });

    test('should return user tips links when filter options is passed', async () => {
      // Arrange
      const userId = mockUser.sub;
      const response: PaginationResponse<TipLink[]> = {
        data: [
          {
            id: userId,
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
      MockPrismaService.$transaction.mockResolvedValueOnce([
        1,
        [
          {
            ...response.data[0],
            income: new Prisma.Decimal(response.data[0].income.amount),
            tipLink: {
              ...response.data[0],
              title: response.data[0].name,
              slug: 'buy-me-beer',
              status: response.data[0].status,
              createdAt: response.data[0].createdAt,
            },
            currency: {
              code: 'NGN',
            },
          },
        ],
      ]);

      // Act
      const result = await tipService.getTipLinks(userId, {
        pageSize: '10',
        pageNumber: '3',
      });

      // Assert
      expect(MockPrismaService.userTipLink.findMany).toBeCalled();
      expect(MockPrismaService.userTipLink.count).toBeCalled();
      expect(MockPrismaService.$transaction).toBeCalled();
      expect(result).toStrictEqual(response);
    });

    test('should return null value for user tip links with no currency', async () => {
      // Arrange
      const linkId = mockUser.jti;
      const response: PaginationResponse<TipLink[]> = {
        data: [
          {
            id: mockUser.sub,
            name: 'Buy Me Beer',
            totalTips: 100,
            income: {
              amount: 50000.0,
              currency: undefined,
            },
            status: Status.ENABLED,
            createdAt: new Date('2022-08-30 17:55:51.665'),
          },
        ],
        count: 1,
      };

      MockPrismaService.$transaction.mockResolvedValueOnce([
        1,
        [
          {
            ...response.data[0],
            income: new Prisma.Decimal(response.data[0].income.amount),
            tipLink: {
              ...response.data[0],
              title: response.data[0].name,
              slug: 'buy-me-beer',
              status: response.data[0].status,
              createdAt: response.data[0].createdAt,
            },
          },
        ],
      ]);

      // Act
      const result = await tipService.getTipLinks(linkId);

      // Assert
      expect(MockPrismaService.userTipLink.findMany).toBeCalled();
      expect(result).toEqual(response);
    });
  });

  describe('getTipLinkTransactions', () => {
    test('should return tip link transactions when filter options is not passed', async () => {
      // Arrange
      const linkId = mockUser.sub;
      const response: PaginationResponse<TipLinkTransaction[]> = {
        data: [
          {
            id: linkId,
            payment: {
              amount: 50000,
              currency: 'NGN',
            },
            tipperName: 'Daniel Moses',
            transactionReference: 'Tips_xfe25364840xdfifbn',
            createdAt: new Date('2022-08-31T10:43:10.972Z'),
          },
          {
            id: linkId,
            payment: {
              amount: 50000,
              currency: 'NGN',
            },
            tipperName: 'Daniel Moses',
            transactionReference: 'Tips_xfe25364840xdfifbn',
            createdAt: new Date('2022-08-31T10:43:10.972Z'),
          },
        ],
        count: 2,
      };
      MockPrismaService.$transaction.mockResolvedValueOnce([
        1,
        1,
        [
          {
            id: linkId,
            amount: new Prisma.Decimal(50000),
            reference: 'Tips_xfe25364840xdfifbn',
            createdAt: new Date('2022-08-31T10:43:10.972Z'),
            customer: { name: 'Daniel Moses' },
            currency: { code: 'NGN' },
          },
        ],
        [
          {
            id: linkId,
            amount: new Prisma.Decimal(50000),
            reference: 'Tips_xfe25364840xdfifbn',
            createdAt: new Date('2022-08-31T10:43:10.972Z'),
            customer: { name: 'Daniel Moses' },
            currency: { code: 'NGN' },
          },
        ],
      ]);

      // Act
      const result = await tipService.getTipLinkTransactions(linkId);

      // Assert
      expect(MockPrismaService.tipTransaction.findMany).toBeCalled();
      expect(MockPrismaService.tipTransaction.count).toBeCalled();
      expect(MockPrismaService.$transaction).toBeCalled();
      expect(result).toStrictEqual(response);
    });

    test('should return tip link transactions when filter options is passed', async () => {
      // Arrange
      const linkId = mockUser.sub;
      const response: PaginationResponse<TipLinkTransaction[]> = {
        data: [
          {
            id: linkId,
            payment: {
              amount: 50000,
              currency: 'NGN',
            },
            tipperName: 'Daniel Moses',
            transactionReference: 'Tips_xfe25364840xdfifbn',
            createdAt: new Date('2022-08-31T10:43:10.972Z'),
          },
          {
            id: linkId,
            payment: {
              amount: 50000,
              currency: 'NGN',
            },
            tipperName: 'Daniel Moses',
            transactionReference: 'Tips_xfe25364840xdfifbn',
            createdAt: new Date('2022-08-31T10:43:10.972Z'),
          },
        ],
        count: 2,
      };
      MockPrismaService.$transaction.mockResolvedValueOnce([
        1,
        1,
        [
          {
            id: linkId,
            amount: new Prisma.Decimal(50000),
            reference: 'Tips_xfe25364840xdfifbn',
            createdAt: new Date('2022-08-31T10:43:10.972Z'),
            customer: { name: 'Daniel Moses' },
            currency: { code: 'NGN' },
          },
        ],
        [
          {
            id: linkId,
            amount: new Prisma.Decimal(50000),
            reference: 'Tips_xfe25364840xdfifbn',
            createdAt: new Date('2022-08-31T10:43:10.972Z'),
            customer: { name: 'Daniel Moses' },
            currency: { code: 'NGN' },
          },
        ],
      ]);

      // Act
      const result = await tipService.getTipLinkTransactions(linkId, {
        pageSize: '10',
        pageNumber: '3',
      });

      // Assert
      expect(MockPrismaService.tipTransaction.findMany).toBeCalled();
      expect(MockPrismaService.tipTransaction.count).toBeCalled();
      expect(MockPrismaService.$transaction).toBeCalled();
      expect(result).toStrictEqual(response);
    });
  });

  describe('getTipLinkPreview', () => {
    test('should return tip link for preview', async () => {
      // Arrange
      const userId = mockUser.sub;
      const response: TipLinkPreview = {
        name: 'Buy Me Beer',
        description: 'link for buying prosper beer',
        userName: 'kodekage',
        currency: 'NGN',
      };
      MockPrismaService.userTipLink.findFirst.mockResolvedValueOnce({
        currency: { code: 'NGN' },
        tipLink: {
          title: 'Buy Me Beer',
          description: 'link for buying prosper beer',
        },
        user: { userName: 'kodekage' },
      });

      // Act
      const result = await tipService.getTipLinkPreview(userId);

      // Assert
      expect(MockPrismaService.userTipLink.findFirst).toBeCalled();
      expect(result).toStrictEqual(response);
    });

    test('should return null value for user tip links with no currency', async () => {
      // Arrange
      const linkId = mockUser.jti;
      const response: TipLinkPreview = {
        name: 'Buy Me Beer',
        description: 'link for buying prosper beer',
        userName: 'kodekage',
        currency: undefined,
      };
      MockPrismaService.userTipLink.findFirst.mockResolvedValueOnce({
        currency: undefined,
        tipLink: {
          title: 'Buy Me Beer',
          description: 'link for buying prosper beer',
        },
        user: { userName: 'kodekage' },
      });

      // Act
      const result = await tipService.getTipLinkPreview(linkId);

      // Assert
      expect(MockPrismaService.userTipLink.findFirst).toBeCalled();
      expect(result).toStrictEqual(response);
      expect(result).toEqual(response);
    });
  });

  describe('verifyTipLink', () => {
    test('should return tip link detail for customers', async () => {
      // Arrange
      const userName = 'kodekage';
      const linkSlug = 'buy-me-beer';
      const response: VerifiyTipLinkResponse = {
        name: 'Buy Me Beer',
        description: 'link for buying prosper beer',
        userName: 'kodekage',
        currencyId: '12345',
        id: '12345',
      };
      MockPrismaService.userTipLink.findFirst.mockResolvedValueOnce({
        currency: { code: 'NGN', id: '12345' },
        tipLink: {
          title: 'Buy Me Beer',
          description: 'link for buying prosper beer',
          id: '12345',
        },
        user: { userName: 'kodekage' },
      });

      // Act
      const result = await tipService.verifyTipLink(userName, linkSlug);

      // Assert
      expect(MockPrismaService.userTipLink.findFirst).toBeCalled();
      expect(result).toStrictEqual(response);
    });

    test('should throw error for request to verify links without tips data', async () => {
      // Arrange
      const userName = 'kodekage';
      const linkSlug = 'buy-me-beer';
      MockPrismaService.userTipLink.findFirst.mockResolvedValueOnce(null);

      // Act
      const result = tipService.verifyTipLink(userName, linkSlug);

      // Assert
      expect(MockPrismaService.userTipLink.findFirst).toBeCalled();
      expect(result).rejects.toThrowError();
    });

    test('should return null value for user tip links with no currency', async () => {
      // Arrange
      const userName = 'kodekage';
      const linkSlug = 'buy-me-beer';
      const response: VerifiyTipLinkResponse = {
        id: '12345',
        name: 'Buy Me Beer',
        description: 'link for buying prosper beer',
        userName: 'kodekage',
        currencyId: undefined,
      };
      MockPrismaService.userTipLink.findFirst.mockResolvedValueOnce({
        currency: undefined,
        tipLink: {
          title: 'Buy Me Beer',
          description: 'link for buying prosper beer',
          id: '12345',
        },
        user: { userName: 'kodekage' },
      });

      // Act
      const result = await tipService.verifyTipLink(userName, linkSlug);

      // Assert
      expect(MockPrismaService.userTipLink.findFirst).toBeCalled();
      expect(result).toStrictEqual(response);
      expect(result).toEqual(response);
    });
  });
});
