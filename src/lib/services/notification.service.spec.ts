import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { PinoLogger } from 'nestjs-pino';
import { MockConfigService, MockPinoLogger } from 'src/utils/testMocks';
import { MailgunRepository } from '../repositories/mailer/mailgun.repository';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  let service: NotificationService;
  let emailService: MailgunRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationService,
        MailgunRepository,
        { provide: ConfigService, useValue: MockConfigService },
        { provide: PinoLogger, useValue: MockPinoLogger },
      ],
    }).compile();

    service = module.get<NotificationService>(NotificationService);
    emailService = module.get<MailgunRepository>(MailgunRepository);
  });

  test('should be defined', () => {
    expect(service).toBeDefined();
    expect(emailService).toBeDefined();
  });

  describe('sendPasswordResetTokenNotification', () => {
    test('should send email when email details are entered', () => {
      // Arrange
      const receiver = 'test@test.test';
      const link = 'https://localhost:3000';
      const user = 'Prosper';
      jest
        .spyOn(emailService, 'sendActionEmail')
        .mockImplementationOnce(() => null);

      // Act
      service.sendPasswordResetTokenNotification(link, receiver, user);

      // Assert
      expect(emailService.sendActionEmail).toBeCalled();
    });

    test('should send email when email details are entered', async () => {
      // Arrange
      const receiver = '';
      const link = 'https://localhost:3000';
      const user = 'Prosper';
      jest
        .spyOn(emailService, 'sendActionEmail')
        .mockImplementationOnce(() =>
          Promise.reject(new BadRequestException('bad request')),
        );

      // Act
      await service
        .sendPasswordResetTokenNotification(link, receiver, user)
        .catch(() => {
          // Assert
          expect(emailService.sendActionEmail).toBeCalled();
          expect(emailService.sendActionEmail).rejects.toThrowError();
        });
    });
  });

  describe('sendSuccessfulPasswordResetNotification', () => {
    test('should send email when email receiver is added', async () => {
      // Arrange
      const receiver = 'test@test.test';
      const user = 'Prosper';
      jest.spyOn(emailService, 'sendEmail').mockImplementation(() => null);

      // Act
      service.sendSuccessfulPasswordResetNotification(receiver, user);

      // Assert
      expect(emailService.sendEmail).toBeCalled();
    });

    test('should send email when email details are entered', async () => {
      // Arrange
      const receiver = '';
      const user = '';

      jest
        .spyOn(emailService, 'sendEmail')
        .mockImplementationOnce(() =>
          Promise.reject(new BadRequestException('bad request')),
        );

      // Act
      await service
        .sendSuccessfulPasswordResetNotification(receiver, user)
        .catch(() => {
          // Assert
          expect(emailService.sendEmail).toBeCalled();
          expect(emailService.sendEmail).rejects.toThrowError();
        });
    });
  });
});
