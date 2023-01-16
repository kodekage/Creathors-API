export interface IMailgunInvoiceTemplateVariables {
  receiverName: string;
  openingMessages: string[];
  transactionDetails: { [key: string]: string };
  closingMessages: string[];
}
