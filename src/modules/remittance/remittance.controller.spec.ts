import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { PinoLogger } from 'nestjs-pino';
import { CreateTipRemittanceLinkDto } from 'src/dtos/remittance.dto';
import { PaymentHandlerFactory } from 'src/factories/paymentHandler';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { RemittanceQueueRepository } from 'src/lib/repositories/queue/queue.repository';
import { CreatePaymentLinkResponse } from 'src/dtos/responses/paymentProviders.response';
import { Helpers } from 'src/lib/services/helpers';
import {
  MockPrismaService,
  MockPinoLogger,
  MockConfigService,
  MockHelpers,
  MockRemittanceQueueRepository,
  MockPaymentHandlerFactory,
  MockOrderService,
} from 'src/utils/testMocks';
import { OrdersService } from '../orders/orders.service';
import { RemittanceController } from './remittance.controller';
import { RemittanceService } from './remittance.service';

describe('RemittanceController', () => {
  let remittanceController: RemittanceController;
  let remittanceService: RemittanceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RemittanceController],
      providers: [
        RemittanceService,
        { provide: PrismaRepository, useValue: MockPrismaService },
        { provide: PinoLogger, useValue: MockPinoLogger },
        { provide: PaymentHandlerFactory, useClass: MockPaymentHandlerFactory },
        { provide: ConfigService, useValue: MockConfigService },
        { provide: Helpers, useValue: MockHelpers },
        {
          provide: RemittanceQueueRepository,
          useValue: MockRemittanceQueueRepository,
        },
        {
          provide: OrdersService,
          useValue: MockOrderService,
        },
      ],
    }).compile();

    remittanceController =
      module.get<RemittanceController>(RemittanceController);
    remittanceService = module.get<RemittanceService>(RemittanceService);
  });

  it('should be defined', () => {
    expect(remittanceController).toBeDefined();
  });

  describe('getTipPaymentLink', () => {
    test('should return payment link', async () => {
      // Arrange
      const body: CreateTipRemittanceLinkDto = {
        linkDetails: { tipLinkId: '1234-XXXX', tipLinkSlug: 'pay-now-now' },
        currencyId: '123456789',
        creathor: { username: 'kodekage' },
        customer: {
          name: 'Daniel Moses',
          email: 'test@test.test',
          message: 'thanks for all you do chief',
        },
        amount: 5000,
        interval: 'one-time',
      };
      const response: CreatePaymentLinkResponse = {
        link: 'https://ravemodal-dev.herokuapp.com/v3/hosted/pay/8ccc63c28f29c0a5a867',
      };
      jest
        .spyOn(remittanceService, 'generateTipPaymentLink')
        .mockResolvedValueOnce({
          ...response,
        });

      // Act
      const result = await remittanceController.getTipPaymentLink(body);

      // Assert
      expect(remittanceService.generateTipPaymentLink).toBeCalled();
      expect(result).toStrictEqual(response);
    });
  });
});
