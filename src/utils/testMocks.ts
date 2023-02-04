import { createMock } from '@golevelup/ts-jest';
import { PinoLogger } from 'nestjs-pino';
import { ExecutionContext } from '@nestjs/common';
import { DecodedJwt } from 'src/types/auth';
import { WithdrawalAccountResponse } from 'src/dtos/responses/withdrawalAccount.response';

export const MockPrismaService = {
  $transaction: jest.fn().mockResolvedValue([]),
  user: {
    findMany: jest.fn().mockResolvedValue([]),
    findUnique: jest.fn().mockResolvedValue({}),
    update: jest.fn().mockResolvedValue({}),
    create: jest.fn().mockResolvedValue({}),
    delete: jest.fn().mockResolvedValue({}),
    findFirstOrThrow: jest.fn().mockResolvedValue({}),
    findFirst: jest.fn().mockResolvedValue({}),
  },
  store: {
    findMany: jest.fn().mockResolvedValue([]),
    findUnique: jest.fn().mockResolvedValue({}),
    update: jest.fn().mockResolvedValue({}),
    create: jest.fn().mockResolvedValue({}),
    delete: jest.fn().mockResolvedValue({}),
    findFirstOrThrow: jest.fn().mockResolvedValue({}),
    findFirst: jest.fn().mockResolvedValue({}),
  },
  currency: {
    findMany: jest.fn().mockResolvedValue([]),
    findUnique: jest.fn().mockResolvedValue({}),
    findFirst: jest.fn().mockResolvedValue({}),
    update: jest.fn().mockResolvedValue({}),
    create: jest.fn().mockResolvedValue({}),
    delete: jest.fn().mockResolvedValue({}),
  },
  customer: {
    findMany: jest.fn().mockResolvedValue([]),
    findUnique: jest.fn().mockResolvedValue({}),
    findFirst: jest.fn().mockResolvedValue({}),
    update: jest.fn().mockResolvedValue({}),
    upsert: jest.fn().mockResolvedValue({}),
    create: jest.fn().mockResolvedValue({}),
    delete: jest.fn().mockResolvedValue({}),
  },
  walletType: {
    findMany: jest.fn().mockResolvedValue([]),
    findUnique: jest.fn().mockResolvedValue({}),
    update: jest.fn().mockResolvedValue({}),
    create: jest.fn().mockResolvedValue({}),
    delete: jest.fn().mockResolvedValue({}),
  },
  withdrawalAccount: {
    findMany: jest.fn().mockResolvedValue([]),
    findUnique: jest.fn().mockResolvedValue({}),
    update: jest.fn().mockResolvedValue({}),
    create: jest.fn().mockResolvedValue({}),
    delete: jest.fn().mockResolvedValue({}),
  },
  userNotificationConfiguration: {
    findFirst: jest.fn().mockResolvedValue({}),
    findMany: jest.fn().mockResolvedValue([]),
    findUnique: jest.fn().mockResolvedValue({}),
    update: jest.fn().mockResolvedValue({}),
    create: jest.fn().mockResolvedValue({}),
    delete: jest.fn().mockResolvedValue({}),
  },
  tipLink: {
    findMany: jest.fn().mockResolvedValue([]),
    findUnique: jest.fn().mockResolvedValue({}),
    findFirst: jest.fn().mockResolvedValue({}),
    findFirstOrThrow: jest.fn().mockResolvedValue({}),
    update: jest.fn().mockResolvedValue({}),
    create: jest.fn().mockResolvedValue({}),
    delete: jest.fn().mockResolvedValue({}),
    count: jest.fn().mockResolvedValueOnce(0),
  },
  tipTransaction: {
    findMany: jest.fn().mockResolvedValue([]),
    findUnique: jest.fn().mockResolvedValue({}),
    findFirst: jest.fn().mockResolvedValue({}),
    update: jest.fn().mockResolvedValue({}),
    create: jest.fn().mockResolvedValue({}),
    delete: jest.fn().mockResolvedValue({}),
    count: jest.fn().mockResolvedValueOnce(0),
  },
  reocurringTipTransaction: {
    findMany: jest.fn().mockResolvedValue([]),
    findUnique: jest.fn().mockResolvedValue({}),
    findFirst: jest.fn().mockResolvedValue({}),
    update: jest.fn().mockResolvedValue({}),
    create: jest.fn().mockResolvedValue({}),
    delete: jest.fn().mockResolvedValue({}),
    count: jest.fn().mockResolvedValueOnce(0),
  },
  userWallet: {
    findMany: jest.fn().mockResolvedValue([]),
    findUnique: jest.fn().mockResolvedValue({}),
    findFirst: jest.fn().mockResolvedValue({}),
    update: jest.fn().mockResolvedValue({}),
    create: jest.fn().mockResolvedValue({}),
    delete: jest.fn().mockResolvedValue({}),
    count: jest.fn().mockResolvedValueOnce(0),
  },
};

export const MockNotificationService = {
  sendWelcomeNotification: jest.fn(),
  sendUserSuccessfulTipNotification: jest.fn(),
  sendCustomersSuccessfulTipNotification: jest.fn(),
  sendPasswordResetTokenNotification: jest.fn(),
  sendSuccessfulPasswordResetNotification: jest.fn(),
  sendEmailVerificationTokenLinkNotification: jest.fn(),
  sendSuccessfulEmailVerificationNotification: jest.fn(),
  sendUserSuccessfulTransferNotification: jest.fn(),
};
export const MockPinoLogger = createMock<PinoLogger>();
export const MockJwtService = {
  signAsync: jest.fn().mockResolvedValue({}),
  decode: jest.fn().mockResolvedValue({}),
};

export const MockConfigService = {
  get: jest.fn().mockReturnValue({
    refreshTokenSecret: 'xxxx',
    accessTokenSecret: 'xxxx',
    dashboardServiceUrl: 'http://localhost:5000',
    key: 'xxxx',
    tipServiceUrl: 'http://localhost:5000',
  }),
};

export const MockCacheManager = {
  set: jest.fn(),
  get: jest.fn(),
  del: jest.fn(),
  reset: jest.fn(),
  store: {
    get: jest.fn(),
    set: jest.fn(),
  },
  wrap: jest.fn(),
};

export const MockRefreshTokenAuthGuard = {
  canActivate: jest.fn((context: ExecutionContext) => {
    const req = context.switchToHttp().getRequest();
    req.user = {
      sub: 'd6bbfd9f-69fa-4728-954a-81e45b8aad2d',
      email: 'test@test.test',
      iat: 1234567,
      exp: 1234567,
      jti: 'd6bbfd9f-69fa-4728-954a-81e45b8aad2d',
    };

    return true;
  }),
};

export const MockMediaProcessor = {
  uploadProfilePicture: jest.fn().mockResolvedValue({}),
};

export class MockPaymentHandlerFactory {
  findOne() {
    return MockPaymentProvider;
  }
}

export const MockPaymentProvider = {
  verifyBankAccount: jest.fn(),
  getSupportedBanks: jest.fn(),
  createTipPaymentLink: jest.fn(),
  createPaymentPlan: jest.fn(),
  createReocurringTipPaymentLink: jest.fn(),
};

export const MockWebhookHandlerFactory = {
  findOne: jest.fn().mockResolvedValue({}),
  all: jest.fn().mockResolvedValue({}),
};

export const mockRefreshToken =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI4NTRlNGRmMC00YzNjLTQxYmQtOTM0YS1kY2Y0NjAxMDQ5MTIiLCJlbWFpbCI6Im9wYXJhcHJvc3Blcjc5QGdtYWlsLmNvbSIsImlhdCI6MTY2MDcyNjE3OSwiZXhwIjoxNjYxMzMwOTc5LCJqdGkiOiJmMWIxNzI5Mi0xYzgyLTQ4YjYtYWQwZC0zYWNlNDEwYzc3NGYifQ.9DqKc8TY_mnAvXsnWcO9Jg_07XOZ_TwTovE2ywB82vo';

export const mockUser: DecodedJwt = {
  sub: 'c4ae9199-2c5b-4d53-94dd-47855995e261',
  jti: 'c4ae9199-2c5b-4d53-94dd-47855995e261',
  exp: 123456789,
  iat: 123456709,
  email: 'test@test.test',
};

export const mockWithdrawalAccountResponse: WithdrawalAccountResponse = {
  id: mockUser.sub,
  name: 'Prosper Opara',
  number: '0690000031',
  bankCode: '044',
  bankName: 'Access Bank',
  currency: {
    code: 'NGN',
    symbol: 'NGN',
  },
};

export const MockHelpers = {
  sluggify: jest.fn().mockResolvedValue(''),
  getPaginationOffset: jest.fn().mockResolvedValue(0),
  setPaginationPageNumber: jest.fn().mockResolvedValue(1),
  setPaginationPageSize: jest.fn().mockResolvedValue(10),
  generateTransactionReference: jest.fn().mockResolvedValue('reference'),
  generateUniqueId: jest.fn().mockResolvedValue('12345'),
};

export const MockRemittanceQueueRepository = {
  addTipToQueue: jest.fn().mockResolvedValue(true),
};

export const MockMixPanelRepository = {
  trackUserSignup: jest.fn().mockResolvedValue(null),
  trackUserLogin: jest.fn().mockResolvedValue(null),
  trackSuccessfulUserTips: jest.fn().mockResolvedValue(null),
  trackUnsuccessfulUserTips: jest.fn().mockResolvedValue(null),
  trackSuccessfulUserWithdrawals: jest.fn().mockResolvedValue(null),
  trackUnsuccessfulUserWithdrawals: jest.fn().mockResolvedValue(null),
  trackCreatedTipLink: jest.fn().mockResolvedValue(null),
};

export const MockOrderService = {
  saveOrderDetails: jest.fn().mockResolvedValue(null),
};
