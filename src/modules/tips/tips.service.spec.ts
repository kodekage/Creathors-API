import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CreateTipLinkDto } from 'src/dtos/tips.dto';
import { Helpers } from 'src/lib/constants/helpers';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { CreateTipLinkResponse } from 'src/lib/responses/tips.response';
import { MockHelpers, MockPrismaService, mockUser } from 'src/utils/testMocks';
import { TipsService } from './tips.service';

describe('TipsService', () => {
  let tipService: TipsService;

  beforeEach(async () => {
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
      MockPrismaService.tipLink.create.mockResolvedValueOnce({
        ...response,
        title: response.name,
      });

      // Act
      const result = await tipService.createTipLink(mockUser.sub, body);

      // Arrange
      expect(MockPrismaService.tipLink.create).toBeCalled();
      expect(result).toEqual(response);
    });

    test('should throw error when attempting to create a link using already existing data', async () => {
      // Arrange
      const body: CreateTipLinkDto = {
        name: 'Buy Me Beer',
        description: 'link for receiving payments',
      };
      MockPrismaService.tipLink.create.mockRejectedValueOnce(
        new BadRequestException('Request body contains already existing data'),
      );

      // Act
      const result = tipService.createTipLink(mockUser.sub, body);

      // Arrange
      expect(MockPrismaService.tipLink.create).toBeCalled();
      expect(result).rejects.toThrowError(
        'Request body contains already existing data',
      );
    });
  });
});
