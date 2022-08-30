import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CreateTipLinkDto, EditTipLinkDto } from 'src/dtos/tips.dto';
import { Helpers } from 'src/lib/services/helpers';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { CreateTipLinkResponse } from 'src/lib/responses/tips.response';
import { MockHelpers, MockPrismaService, mockUser } from 'src/utils/testMocks';
import { TipsService } from './tips.service';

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
});
