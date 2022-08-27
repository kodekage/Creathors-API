import { registerAs } from '@nestjs/config';
import { IMailGunConfig } from 'src/interfaces/iMailerService';

export const MailgunConfiguration = registerAs(
  'mailgunService',
  (): IMailGunConfig => ({
    adminEmail: process.env.MAILGUN_ADMIN_EMAIL,
    domain: process.env.MAILGUN_DOMAIN,
    key: process.env.MAILGUN_API_KEY || 'test-key',
  }),
);
