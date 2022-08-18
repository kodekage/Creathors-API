export interface IMailGunConfig {
  adminEmail: string;
  domain: string;
  key: string;
}

export interface IMailerService {
  sendEmail: (
    receiver: string,
    subject: string,
    message: string,
    html: string,
  ) => void;
}
