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

  public async sendEmail(
    receiver: string,
    subject: string,
    message: string,
    html: string,
  ) {
    const response = await this.transporter.messages
      .create(this.domain, {
        from: `Creathor <${this.adminEmail}>`,
        to: receiver,
        subject,
        text: message,
        html,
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
}
