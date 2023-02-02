import { Test, TestingModule } from '@nestjs/testing';
import { CustomersService } from './customers.service';
import { PrismaRepository } from '../../lib/repositories/prisma/prisma.repository';
import {
  MockHelpers,
  MockPinoLogger,
  MockPrismaService,
} from '../../utils/testMocks';
import { PinoLogger } from 'nestjs-pino';
import { Helpers } from '../../lib/services/helpers';

describe('CustomersService', () => {
  let service: CustomersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CustomersService,
        { provide: PrismaRepository, useValue: MockPrismaService },
        { provide: Helpers, useValue: MockHelpers },
      ],
    }).compile();

    service = module.get<CustomersService>(CustomersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
