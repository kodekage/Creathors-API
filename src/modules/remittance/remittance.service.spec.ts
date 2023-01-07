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
  MockConfigService,
  MockHelpers,
  MockOrderService,
  MockPaymentHandlerFactory,
  MockPaymentProvider,
  MockPinoLogger,
  MockPrismaService,
  MockRemittanceQueueRepository,
} from 'src/utils/testMocks';
import { OrdersService } from '../orders/orders.service';
import { RemittanceService } from './remittance.service';

describe('RemittanceService', () => {
  let remittanceService: RemittanceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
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

    remittanceService = module.get<RemittanceService>(RemittanceService);
  });

  test('should be defined', () => {
    expect(remittanceService).toBeDefined();
  });

  describe('generateTipPaymentLink', () => {
    test('should generate payment link for one-time tipping', async () => {
      // Arrange
      const payload: CreateTipRemittanceLinkDto = {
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
      MockPrismaService.tipLink.findFirst.mockResolvedValueOnce({
        user: { id: '12345' },
        currency: { code: 'NGN' },
      });
      MockPaymentProvider.createTipPaymentLink.mockResolvedValueOnce({
        ...response,
      });

      // Act
      const result = await remittanceService.generateTipPaymentLink(payload);

      // Assert
      expect(MockPaymentProvider.createTipPaymentLink).toBeCalled();
      expect(MockPaymentProvider.createPaymentPlan).not.toBeCalled();
      expect(
        MockPaymentProvider.createReocurringTipPaymentLink,
      ).not.toBeCalled();
      expect(result).toStrictEqual(response);
    });

    test('should generate payment link for reocurring tippings', async () => {
      // Arrange
      const payload: CreateTipRemittanceLinkDto = {
        linkDetails: { tipLinkId: '1234-XXXX', tipLinkSlug: 'pay-now-now' },
        currencyId: '123456789',
        creathor: { username: 'kodekage' },
        customer: {
          name: 'Daniel Moses',
          email: 'test@test.test',
          message: 'thanks for all you do chief',
        },
        amount: 5000,
        interval: 'monthly',
      };
      const response: CreatePaymentLinkResponse = {
        link: 'https://ravemodal-dev.herokuapp.com/v3/hosted/pay/8ccc63c28f29c0a5a867',
      };
      MockPrismaService.tipLink.findFirst.mockResolvedValueOnce({
        user: { id: '12345' },
        currency: { code: 'NGN' },
      });
      MockPaymentProvider.createPaymentPlan.mockResolvedValueOnce({
        planId: 1234,
        planToken: 'xyz',
      });
      MockPaymentProvider.createReocurringTipPaymentLink.mockResolvedValueOnce({
        ...response,
      });

      // Act
      const result = await remittanceService.generateTipPaymentLink(payload);

      // Assert
      expect(result).toStrictEqual(response);
    });
  });
});
