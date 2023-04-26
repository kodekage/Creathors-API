import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as formData from 'form-data';
import Mailgun from 'mailgun.js';
import Client from 'mailgun.js/client';
import { PinoLogger } from 'nestjs-pino';
import {
  IMailerService,
  IMailGunConfig,
} from '../../../interfaces/iMailerService';
import { IMailgunInvoiceTemplateVariables } from '../../../interfaces/iNotificationService';

@Injectable()
export class MailgunRepository implements IMailerService {
  private transporter: Client;
  private adminEmail: string;
  private domain: string;
  private logContext: (functionName: string) => string;

  constructor(
    private configService: ConfigService,
    private logger: PinoLogger,
  ) {
    const mailgun = new Mailgun(formData);

    this.transporter = mailgun.client({
      username: 'api',
      key: this.configService.get<IMailGunConfig>('mailgunService').key,
    });

    this.adminEmail =
      this.configService.get<IMailGunConfig>('mailgunService').adminEmail;
    this.domain =
      this.configService.get<IMailGunConfig>('mailgunService').domain;

    this.logContext = (functionName: string): string => {
      return `mailgun-repository.${functionName}`;
    };
  }

  public async sendActionEmail(
    receiverEmail: string,
    subject: string,
    message: string,
    receiverName: string,
    actionUrl: string,
    actionText: string,
  ) {
    const response = await this.transporter.messages
      .create(this.domain, {
        from: `Creathor <${this.adminEmail}>`,
        to: receiverEmail,
        subject: `Creathor - ${subject}`,
        template: 'call-to-action',
        'h:X-Mailgun-Variables': JSON.stringify({
          heading: subject,
          receiverName: receiverName,
          message: message,
          actionUrl: actionUrl,
          actionText: actionText,
          body: message,
        }),
      })
      .catch((error) => {
        this.logger.error(
          {
            method: this.logContext('sendActionEmail'),
            error,
          },
          'Mailgun Error',
        );
        throw new BadRequestException(error);
      });

    this.logger.debug(
      {
        method: this.logContext('sendActionEmail'),
        response,
      },
      'Mailgun Response',
    );
  }

  public async sendEmail(
    receiverEmail: string,
    subject: string,
    message: string,
    receiverName: string,
  ) {
    const response = await this.transporter.messages
      .create(this.domain, {
        from: `Creathor <${this.adminEmail}>`,
        to: receiverEmail,
        subject: `Creathor - ${subject}`,
        template: 'generic-message',
        'h:X-Mailgun-Variables': JSON.stringify({
          heading: subject,
          receiverName: receiverName,
          message: message,
        }),
      })
      .catch((error) => {
        this.logger.error(
          {
            method: this.logContext('sendEmail'),
            error,
          },
          'Mailgun Error',
        );
        throw new BadRequestException(error);
      });

    this.logger.debug(
      {
        method: this.logContext('sendEmail'),
        response,
      },
      'Mailgun Response',
    );
  }

  public async sendTransactionEmail(
    receiverEmail: string,
    subject: string,
    message: IMailgunInvoiceTemplateVariables,
  ) {
    const response = await this.transporter.messages
      .create(this.domain, {
        from: `Creathor <${this.adminEmail}>`,
        to: receiverEmail,
        subject: `Creathor - ${subject}`,
        template: 'invoice_template',
        'h:X-Mailgun-Variables': JSON.stringify(message),
      })
      .catch((error) => {
        this.logger.error(
          {
            method: this.logContext('sendTransactionEmail'),
            error,
          },
          'Mailgun Error',
        );
        throw new BadRequestException(error);
      });

    this.logger.debug(
      {
        method: this.logContext('sendTransactionEmail'),
        response,
      },
      'Mailgun Response',
    );
  }
}
