export interface IMailGunConfig {
  adminEmail: string;
  domain: string;
  key: string;
}

export interface IMailerService {
  sendEmail: (
    receiverEmail: string,
    subject: string,
    message: string,
    receiverName: string,
  ) => void;
}
