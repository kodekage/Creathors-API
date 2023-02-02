import { Test, TestingModule } from '@nestjs/testing';
import { CustomersController } from './customers.controller';
import { CustomersService } from './customers.service';
import { PrismaRepository } from '../../lib/repositories/prisma/prisma.repository';
import { MockHelpers, MockPrismaService } from '../../utils/testMocks';
import { Helpers } from '../../lib/services/helpers';

describe('CustomersController', () => {
  let controller: CustomersController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CustomersController],
      providers: [
        CustomersService,
        { provide: PrismaRepository, useValue: MockPrismaService },
        { provide: Helpers, useValue: MockHelpers },
      ],
    }).compile();

    controller = module.get<CustomersController>(CustomersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
