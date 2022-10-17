import { CACHE_MANAGER } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { PinoLogger } from 'nestjs-pino';
import { AuthVerifySignupDetailsDto } from 'src/dtos/auth.dto';
import { MixpanelRepository } from 'src/lib/repositories/metrics/mixpanel.repository';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { Helpers } from 'src/lib/services/helpers';
import { NotificationService } from 'src/lib/services/notification.service';
import {
  MockPrismaService,
  MockPinoLogger,
  MockConfigService,
  MockHelpers,
  MockNotificationService,
  MockJwtService,
  MockCacheManager,
  MockMixPanelRepository,
} from 'src/utils/testMocks';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let authController: AuthController;
  let authService: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        AuthService,
        { provide: PrismaRepository, useValue: MockPrismaService },
        { provide: PinoLogger, useValue: MockPinoLogger },
        { provide: ConfigService, useValue: MockConfigService },
        { provide: Helpers, useValue: MockHelpers },
        { provide: NotificationService, useValue: MockNotificationService },
        { provide: JwtService, useValue: MockJwtService },
        { provide: CACHE_MANAGER, useValue: MockCacheManager },
        { provide: 'CACHE_MODULE_OPTIONS', useValue: {} },
        { provide: MixpanelRepository, useValue: MockMixPanelRepository },
      ],
    }).compile();

    authController = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  test('should be defined', () => {
    expect(authController).toBeDefined();
  });

  describe('verifySignupDetails', () => {
    test('should verify signup details that dont exisit', async () => {
      // Arrange
      const body: AuthVerifySignupDetailsDto = {
        email: 'test@test.test',
        phoneNumber: '081762340',
        userName: 'kodekage',
      };
      jest
        .spyOn(authService, 'verifySignupDetails')
        .mockResolvedValueOnce(undefined);

      // Act
      const result = await authController.verifySignupDetails(body);

      // Assert
      expect(authService.verifySignupDetails).toBeCalled();
      expect(result).toBeUndefined();
    });
  });
});
