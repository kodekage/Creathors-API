import { Injectable } from '@nestjs/common';
import { MailgunRepository } from '../repositories/mailer/mailgun.repository';
import { IMailgunInvoiceTemplateVariables } from '../../interfaces/iNotificationService';

@Injectable()
export class NotificationService {
  constructor(private emailService: MailgunRepository) {}

  // TODO: update verification email link
  public async sendWelcomeNotification(
    receiver: string,
    firstName: string,
    token: string,
  ) {
    const message = `
      Thanks for signing up to use the creathors platform. You account has been registered successfully 🚀 \n\n

      Please verify your account email address (link expires in 30 mins)
    `;
    const actionUrl = `${process.env.DASHBOARD_SERVICE_URL}/verify/${token}`;
    const actionText = 'Verify your email address';

    await this.emailService.sendActionEmail(
      receiver,
      'Welcome',
      message,
      firstName,
      actionUrl,
      actionText,
    );
  }

  public async sendUserSuccessfulTipNotification(
    receiverEmail: string,
    receiverName: string,
    tip: { amount: number; currencyCode: string; customerName: string },
  ) {
    const mailMessage = `You have been tipped a total of ${tip.currencyCode} ${tip.amount} by ${tip.customerName}`;
    await this.emailService.sendEmail(
      receiverEmail,
      'Tip received 🎉',
      mailMessage,
      receiverName,
    );
  }

  public async sendUserSuccessfulStoreOrderPaymentNotification(
    receiverEmail: string,
    receiverName: string,
    payload: {
      amount: number;
      transactionReference: string;
      storeName: string;
      customerPhone: string;
      paymentDate: Date;
    },
  ) {
    const openingMessages: string[] = [
      'You’ve made a new sale on your Creathor Shop - [storename]. Here are the details of this sale;',
    ];
    const closingMessages: string[] = ['Thank you for choosing Creathor.'];

    const mailMessage: IMailgunInvoiceTemplateVariables = {
      receiverName,
      openingMessages,
      closingMessages,
      transactionDetails: {
        Store: payload.storeName,
        Amount: payload.amount.toLocaleString(),
        'Transaction Reference': payload.transactionReference,
        'Payment Date': payload.paymentDate.toDateString(),
        'Customer Phone': payload.customerPhone,
      },
    };

    await this.emailService.sendTransactionEmail(
      receiverEmail,
      'You Just Made a Sale on Creathor 🎉',
      mailMessage,
    );
  }

  public async sendCustomerSuccessfulStoreOrderPaymentNotification(
    receiverEmail: string,
    receiverName: string,
    payload: {
      amount: number;
      transactionReference: string;
      storeName: string;
      paymentDate: Date;
    },
    productLink: string,
  ) {
    const openingMessages: string[] = [
      'Thank you for your order. We hope you enjoyed shopping with us.',
      `Download your item here 👉🏽 ${productLink}`,
      'Here are your order details;',
    ];
    const closingMessages: string[] = [
      `You can also sell your ebooks, recipes, online courses and more as 
       a digital creator today. Start by creating your Creathor Shop  👉 
       https://dashboard.creathor.africa/auth/signup`,
    ];

    const mailMessage: IMailgunInvoiceTemplateVariables = {
      receiverName,
      openingMessages,
      closingMessages,
      transactionDetails: {
        Store: payload.storeName,
        Amount: payload.amount.toLocaleString(),
        'Transaction Reference': payload.transactionReference,
        'Payment Date': payload.paymentDate.toDateString(),
      },
    };

    await this.emailService.sendTransactionEmail(
      receiverEmail,
      'Here’s Your Purchase Receipt',
      mailMessage,
    );
  }

  public async sendUserAccountBlockedNotification(
    receiverEmail: string,
    receiverName: string,
  ) {
    const mailMessage = `Your account has been temporarily blocked. Please contact our support team (hello@creathor.africa) to unblock your account`;

    await this.emailService.sendEmail(
      receiverEmail,
      'Account Blocked 🔓',
      mailMessage,
      receiverName,
    );
  }

  public async sendCustomersSuccessfulTipNotification(
    receiverEmail: string,
    receiverName: string,
    tip: { amount: number; currencyCode: string; userName: string },
  ) {
    const mailMessage = `You have successfully tipped ${tip.userName} a total of ${tip.currencyCode} ${tip.amount}.`;
    await this.emailService.sendEmail(
      receiverEmail,
      'Tip received 🎉',
      mailMessage,
      receiverName,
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

  public async sendEmailVerificationTokenLinkNotification(
    receiver: string,
    firstName: string,
    token: string,
  ) {
    const actionUrl = `${process.env.DASHBOARD_SERVICE_URL}/verify/${token}`;
    const actionText = 'Verify your email address';

    const message = `
      Please verify your account email address (link expires in 30 mins)
    `;

    await this.emailService.sendActionEmail(
      receiver,
      'Verify Email 🔓',
      message,
      firstName,
      actionUrl,
      actionText,
    );
  }

  public async sendSuccessfulEmailVerificationNotification(
    receiver: string,
    firstName: string,
  ) {
    const message = `
      Your email has been successfully verified
    `;
    await this.emailService.sendEmail(
      receiver,
      'Email verified 🎉',
      message,
      firstName,
    );
  }

  public async sendUserSuccessfulTransferNotification(
    receiverEmail: string,
    receiverName: string,
    transfer: {
      amount: number;
      currencyCode: string;
      wallet: string;
    },
  ) {
    const mailMessage = `You have successfully withdrawn a total of ${transfer.currencyCode} ${transfer.amount} from ${transfer.wallet}`;
    await this.emailService.sendEmail(
      receiverEmail,
      'Withdrawal Successful 🎉',
      mailMessage,
      receiverName,
    );
  }
}
