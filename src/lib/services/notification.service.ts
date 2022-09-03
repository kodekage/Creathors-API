import { Injectable } from '@nestjs/common';
import { MailgunRepository } from '../repositories/mailer/mailgun.repository';

@Injectable()
export class NotificationService {
  constructor(private emailService: MailgunRepository) {}

  // TODO: update verification email link
  public async sendWelcomeNotification(receiver: string, firstName: string) {
    const message = `
      Thanks for signing up to use the creathors platform. You account has been registered successfully 🚀 \n\n

      Please verify your account email address
    `;
    const url = `${process.env.DASHBOARD_SERVICE_URL}/verify`;
    const urlMessage = 'Verify your email address';

    await this.emailService.sendActionEmail(
      receiver,
      'Welcome',
      message,
      firstName,
      url,
      urlMessage,
    );
  }

  public async sendEmailVerificationNotification(receiver: string) {
    const mailMessage = 'Email verified';
    const mailHtml = `
      <p>Your email has been successfully verified.</p>
    `;
    await this.emailService.sendEmail(
      receiver,
      'Email verified',
      mailMessage,
      mailHtml,
    );
  }

  public async sendPasswordResetTokenNotification(
    passwordResetUrl: string,
    receiver: string,
    receiverName: string,
  ) {
    // const mailMessage = `Visit this link to reset your password ${passwordResetUrl}`;
    const mailMessage = `
      It seems you've forgotten your password. \n

      Follow this link  to reset your password. \n

      Please note that this link will only be active for 10 mins. \n
    `;
    await this.emailService.sendActionEmail(
      receiver,
      'Password Reset',
      mailMessage,
      receiverName,
      passwordResetUrl,
      'Password reset link',
    );
  }

  public async sendSuccessfulPasswordResetNotification(
    receiver: string,
    firstName: string,
  ) {
    const mailMessage = `
      Your password has being successfully reset, you can proceed to login.
    `;
    await this.emailService.sendEmail(
      receiver,
      'Successful Password Reset',
      mailMessage,
      firstName,
    );
  }
}
