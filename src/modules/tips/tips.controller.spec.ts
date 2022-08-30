import { Test, TestingModule } from '@nestjs/testing';
import { CreateTipLinkDto } from 'src/dtos/tips.dto';
import { Helpers } from 'src/lib/constants/helpers';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { CreateTipLinkResponse } from 'src/lib/responses/tips.response';
import { MockHelpers, MockPrismaService, mockUser } from 'src/utils/testMocks';
import { TipsController } from './tips.controller';
import { TipsService } from './tips.service';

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
});
