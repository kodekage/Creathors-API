import { Test, TestingModule } from '@nestjs/testing';
import { OrdersController } from './orders.controller';

describe('OrdersController', () => {
  let orderController: OrdersController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrdersController],
    }).compile();

    orderController = module.get<OrdersController>(OrdersController);
  });

  it('should be defined', () => {
    expect(orderController).toBeDefined();
  });
});
