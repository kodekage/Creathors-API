import { Test, TestingModule } from '@nestjs/testing';
import { PinoLogger } from 'nestjs-pino';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { Helpers } from 'src/lib/services/helpers';
import {
  MockPrismaService,
  MockPinoLogger,
  MockHelpers,
} from 'src/utils/testMocks';
import { OrdersService } from './orders.service';

describe('OrdersService', () => {
  let orderService: OrdersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: PrismaRepository, useValue: MockPrismaService },
        { provide: PinoLogger, useValue: MockPinoLogger },
        { provide: Helpers, useValue: MockHelpers },
      ],
    }).compile();

    orderService = module.get<OrdersService>(OrdersService);
  });

  it('should be defined', () => {
    expect(orderService).toBeDefined();
  });
});
