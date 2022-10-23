import { Test, TestingModule } from '@nestjs/testing';
import { OrdersService } from './orders.service';

describe('OrdersService', () => {
  let orderService: OrdersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [OrdersService],
    }).compile();

    orderService = module.get<OrdersService>(OrdersService);
  });

  it('should be defined', () => {
    expect(orderService).toBeDefined();
  });
});
