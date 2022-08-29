import { Injectable } from '@nestjs/common';
import { MailgunRepository } from '../repositories/mailer/mailgun.repository';

@Injectable()
export class NotificationService {
  constructor(private emailService: MailgunRepository) {}

  // TODO: update verification email link
  public async sendWelcomeNotification(receiver: string, firstName: string) {
    const mailMessage = 'Hello Creathor, Welcome!';
    const mailHtml = `
        <p>Hello ${firstName}, <p/>
        
        <p>Thanks for signing up to use the creathors platform. You account has been registered successfully 🚀</p>

        <p>Please verify your account email address</p>

        <a href="#">
          <button>Verify Email Address</button>
        </a>
    `;
    await this.emailService.sendEmail(
      receiver,
      'Creathor - Welcome',
      mailMessage,
      mailHtml,
    );
  }

  public async sendEmailVerificationNotification(receiver: string) {
    const mailMessage = 'Email verified';
    const mailHtml = `
      <p>Your email has been successfully verified.</p>
    `;
    await this.emailService.sendEmail(
      receiver,
      'Creathor - Email verified',
      mailMessage,
      mailHtml,
    );
  }

  public async sendPasswordResetTokenNotification(
    passwordResetUrl: string,
    receiver: string,
  ) {
    const mailMessage = `Visit this link to reset your password ${passwordResetUrl}`;
    const mailHtml = `
        <p>It seems you've forgotten your password</p>
        <p>Follow this link <a href=${passwordResetUrl}>${passwordResetUrl}</a> to reset your password</p>

        <h6>Please note that this link will only be active for 10 mins</h6>
    `;
    await this.emailService.sendEmail(
      receiver,
      'Creathor - Password Reset',
      mailMessage,
      mailHtml,
    );
  }

  public async sendSuccessfulPasswordResetNotification(receiver: string) {
    const mailMessage = 'Your password was successfully reset';
    const mailHtml = `
        <h3>Password reset successful</h3>
        <p>Your password has being successfully reset, you can proceed to login</p>
    `;
    await this.emailService.sendEmail(
      receiver,
      'Creathor - Successful Password Reset',
      mailMessage,
      mailHtml,
    );
  }
}
