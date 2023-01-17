import { Test, TestingModule } from '@nestjs/testing';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { PrismaRepository } from '../../lib/repositories/prisma/prisma.repository';
import {
  MockHelpers,
  MockPinoLogger,
  MockPrismaService,
} from '../../utils/testMocks';
import { PinoLogger } from 'nestjs-pino';
import { Helpers } from '../../lib/services/helpers';

describe('OrdersController', () => {
  let orderController: OrdersController;
  let orderService: OrdersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrdersController],
      providers: [
        OrdersService,
        { provide: PrismaRepository, useValue: MockPrismaService },
        { provide: PinoLogger, useValue: MockPinoLogger },
        { provide: Helpers, useValue: MockHelpers },
      ],
    }).compile();

    orderController = module.get<OrdersController>(OrdersController);
    orderService = module.get<OrdersService>(OrdersService);
  });

  it('should be defined', () => {
    expect(orderController).toBeDefined();
  });
});
