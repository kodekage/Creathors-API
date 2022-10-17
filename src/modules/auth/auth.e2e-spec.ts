import { Test, TestingModule } from '@nestjs/testing';

import {
  CACHE_MANAGER,
  INestApplication,
  NotFoundException,
  UnauthorizedException,
  ValidationPipe,
} from '@nestjs/common';
import * as request from 'supertest';
import { AuthModule } from './auth.module';
import { PinoLogger } from 'nestjs-pino';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { middleware } from 'express-ctx';
import {
  MockCacheManager,
  MockConfigService,
  MockJwtService,
  MockMixPanelRepository,
  MockNotificationService,
  MockPinoLogger,
  MockPrismaService,
  mockRefreshToken,
  MockRefreshTokenAuthGuard,
} from 'src/utils/testMocks';
import { Constants } from 'src/lib/constants';
import { RefreshTokenAuthGuard } from './guards/refreshToken.guard';
import * as bcrypt from 'bcrypt';
import { NotificationService } from 'src/lib/services/notification.service';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { MixpanelRepository } from 'src/lib/repositories/metrics/mixpanel.repository';

describe('Auth', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AuthModule],
    })
      .overrideProvider(PrismaRepository)
      .useValue(MockPrismaService)
      .overrideProvider(ConfigService)
      .useValue(MockConfigService)
      .overrideProvider(NotificationService)
      .useValue(MockNotificationService)
      .overrideProvider(PinoLogger)
      .useValue(MockPinoLogger)
      .overrideProvider(JwtService)
      .useValue(MockJwtService)
      .overrideProvider('CACHE_MODULE_OPTIONS')
      .useValue({})
      .overrideProvider(CACHE_MANAGER)
      .useValue(MockCacheManager)
      .overrideGuard(RefreshTokenAuthGuard)
      .useValue(MockRefreshTokenAuthGuard)
      .overrideProvider(MixpanelRepository)
      .useValue(MockMixPanelRepository)
      .compile();

    app = moduleRef.createNestApplication();
    app.use(middleware);
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();
  });

  test('/auth/signup should throw bad request exception for empty payload', async () => {
    // Arrange
    const body = {};

    return (
      // Act
      request(app.getHttpServer())
        .post('/auth/signup')
        .send(body)

        // Assert
        .expect(400)
        .expect((response) => {
          expect(response.body.message).toBe('Bad Request Exception');
        })
    );
  });

  test('/auth/signup request with correct payload should create user account', async () => {
    // Arrange
    const body = {
      password: 'test',
      email: 'oparaprosper79+8@gmail.com',
      firstName: 'Prosper',
      lastName: 'Opara',
      userName: 'kodekage5',
      phoneNumber: '2348100724502',
      withdrawalAccount: {
        name: 'Prosper Opara',
        number: '0690000031',
        bankCode: '044',
        bankName: 'Access Bank',
        currencyId: '6b02de98-63ea-4fb6-8ff6-a3e94f501c76',
      },
    };

    return request(app.getHttpServer())
      .post('/auth/signup')
      .send(body)
      .expect(201)
      .expect((response) => {
        expect(response.body.message).toBe(Constants.UserSignupMessage);
      });
  });

  test('/auth/signin should login user with correct credentials', async () => {
    // Arrange
    MockPrismaService.user.findFirstOrThrow.mockResolvedValueOnce({
      password: 'test',
      id: '1234',
      firstName: 'prosper',
    });
    jest
      .spyOn(bcrypt, 'compare')
      .mockImplementationOnce(() => Promise.resolve(true));

    return (
      // Act
      request(app.getHttpServer())
        .post('/auth/signin')
        .send({ email: 'test@test.test', password: 'test' })

        // Assert
        .expect(200)
        .expect((response) => {
          expect(response.body.message).toBe(Constants.UserLoginMessage);
        })
    );
  });

  test('/auth/signin should not login user with invalid credentials', async () => {
    // Arrange
    MockPrismaService.user.findFirstOrThrow.mockResolvedValueOnce({
      password: 'wrong',
      id: '1234',
      firstName: 'prosper',
    });
    jest
      .spyOn(bcrypt, 'compare')
      .mockImplementationOnce(() => Promise.resolve(false));

    return (
      // Act
      request(app.getHttpServer())
        .post('/auth/signin')
        .send({ email: 'test@test.test', password: 'test' })

        // Assert
        .expect(404)
        .expect((response) => {
          expect(response.body.message).toBe('invalid user');
        })
    );
  });

  test('/auth/logout should logout users with correct refreshToken', async () => {
    return (
      // Act
      request(app.getHttpServer())
        .post(`/auth/logout?refreshToken=${mockRefreshToken}`)

        // Assert
        .expect(200)
        .expect((response) => {
          expect(response.body.message).toBe(Constants.UserLogoutMessage);
        })
    );
  });

  test('/auth/token/refresh should throw 401 error for requests without an authorization header', async () => {
    // Arrange
    MockRefreshTokenAuthGuard.canActivate.mockImplementationOnce(() => {
      throw new UnauthorizedException();
    });

    return (
      // Act
      request(app.getHttpServer())
        .post('/auth/token/refresh')

        // Assert
        .expect(401)
        .expect((response) => {
          expect(response.body.message).toBe('Unauthorized');
        })
    );
  });

  test('/auth/token/refresh should not generate new tokens for requests with invalid refresh tokens', async () => {
    // Arrange=
    MockCacheManager.get.mockResolvedValueOnce(false);

    return (
      // Act
      request(app.getHttpServer())
        .post('/auth/token/refresh')

        // Assert
        .expect(403)
        .expect((response) => {
          expect(response.body.message).toBe('invalid token');
        })
    );
  });

  test('/auth/token/refresh should generate new tokens for requests with valid refresh tokens', async () => {
    // Arrange=
    MockCacheManager.get.mockResolvedValueOnce(true);

    return (
      // Act
      request(app.getHttpServer())
        .post('/auth/token/refresh')

        // Assert
        .expect(200)
        .expect((response) => {
          expect(response.body.message).toBe(Constants.RefreshTokenMessage);
        })
    );
  });

  test('/auth/forgot-password should throw bad request execption for requests without valid email', async () => {
    return (
      // Act
      request(app.getHttpServer())
        .post('/auth/forgot-password')

        // Assert
        .expect(400)
        .expect((response) => {
          expect(response.body.details).toStrictEqual([
            'email should not be empty',
            'email must be an email',
          ]);
        })
    );
  });

  test('/auth/forgot-password should throw not found execption for requests without valid email', async () => {
    // Arrange
    const body = { email: 'test@test.test' };
    MockPrismaService.user.findFirstOrThrow.mockImplementationOnce(() => {
      throw new NotFoundException('email not found');
    });

    return (
      // Act
      request(app.getHttpServer())
        .post('/auth/forgot-password')
        .send(body)

        // Assert
        .expect(404)
        .expect((response) => {
          expect(response.body.details).toBe('email not found');
        })
    );
  });

  test('/auth/forgot-password should return password reset link for requests with valid email', async () => {
    // Arrange
    const body = { email: 'test@test.test' };

    return (
      // Act
      request(app.getHttpServer())
        .post('/auth/forgot-password')
        .send(body)

        // Assert
        .expect(201)
        .expect((response) => {
          const url = new URL(response.body.data.link);

          expect(response.body.message).toBe(Constants.ForgotPasswordMessage);
          expect(url.searchParams.get('token')).toBeDefined();
        })
    );
  });

  test('/auth/reset-password should throw bad request execption for requests without request query tokens and body', async () => {
    return (
      // Act
      request(app.getHttpServer())
        .post('/auth/reset-password')

        // Assert
        .expect(400)
        .expect((response) => {
          expect(response.body.message).toBe('Bad Request Exception');
          expect(response.body.details).toStrictEqual([
            'password should not be empty',
            'password must be a string',
            'confirmPassword should not be empty',
            'confirmPassword must be a string',
          ]);
        })
    );
  });

  test('/auth/reset-password should reset password for users with valid reset password token', async () => {
    // Arrange
    MockCacheManager.get.mockReturnValueOnce('test@test.test');

    return (
      // Act
      request(app.getHttpServer())
        .post(`/auth/reset-password?token=12345`)
        .send({ password: 'test', confirmPassword: 'test' })

        // Assert
        .expect(200)
        .expect((response) => {
          expect(response.body.message).toBe(Constants.PasswordResetMessage);
        })
    );
  });

  test('/auth/reset-password should not reset password for users with new password mis-match', async () => {
    // Arrange
    MockCacheManager.get.mockReturnValueOnce('test@test.test');

    return (
      // Act
      request(app.getHttpServer())
        .post(`/auth/reset-password?token=12345`)
        .send({ password: 'test', confirmPassword: 'test2' })

        // Assert
        .expect(400)
        .expect((response) => {
          expect(response.body.message).toBe('Password mismatch');
        })
    );
  });

  afterEach(async () => {
    await app.close();
    jest.clearAllMocks();
  });
});
