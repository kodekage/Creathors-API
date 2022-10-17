import { Test, TestingModule } from '@nestjs/testing';
import { PinoLogger } from 'nestjs-pino';
import { WebhookHandlerFactory } from 'src/factories/webhookHandler';
import { MixpanelRepository } from 'src/lib/repositories/metrics/mixpanel.repository';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { RemittanceQueueRepository } from 'src/lib/repositories/queue/queue.repository';
import { Helpers } from 'src/lib/services/helpers';
import { NotificationService } from 'src/lib/services/notification.service';
import {
  MockPrismaService,
  MockPinoLogger,
  MockWebhookHandlerFactory,
  MockHelpers,
  MockNotificationService,
  MockRemittanceQueueRepository,
  MockMixPanelRepository,
} from 'src/utils/testMocks';
import { WebhooksController } from './webhooks.controller';
import { WebhooksService } from './webhooks.service';

describe('WebhooksController', () => {
  let webhookController: WebhooksController;
  let webhooksService: WebhooksService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WebhooksController],
      providers: [
        WebhooksService,
        { provide: PrismaRepository, useValue: MockPrismaService },
        { provide: PinoLogger, useValue: MockPinoLogger },
        { provide: WebhookHandlerFactory, useValue: MockWebhookHandlerFactory },
        { provide: Helpers, useValue: MockHelpers },
        { provide: NotificationService, useValue: MockNotificationService },
        {
          provide: RemittanceQueueRepository,
          useValue: MockRemittanceQueueRepository,
        },
        { provide: MixpanelRepository, useValue: MockMixPanelRepository },
      ],
    }).compile();

    webhookController = module.get<WebhooksController>(WebhooksController);
    webhooksService = module.get<WebhooksService>(WebhooksService);
  });

  it('should be defined', () => {
    expect(webhookController).toBeDefined();
    expect(webhooksService).toBeDefined();
  });
});
