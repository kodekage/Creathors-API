import { Test, TestingModule } from '@nestjs/testing';
import { PinoLogger } from 'nestjs-pino';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { Helpers } from 'src/lib/services/helpers';
import {
  MockPrismaService,
  MockPinoLogger,
  MockHelpers,
} from 'src/utils/testMocks';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';

describe('AnalyticsController', () => {
  let controller: AnalyticsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AnalyticsController],
      providers: [
        AnalyticsService,
        { provide: PrismaRepository, useValue: MockPrismaService },
        { provide: PinoLogger, useValue: MockPinoLogger },
        { provide: Helpers, useValue: MockHelpers },
      ],
    }).compile();

    controller = module.get<AnalyticsController>(AnalyticsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
