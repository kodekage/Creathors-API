export interface IInvoiceProducts {
  name: string;
  url: string;
}

export interface IMailgunInvoiceTemplateVariables {
  receiverName: string;
  openingMessages: string[];
  transactionDetails: { [key: string]: string };
  closingMessages: string[];

  products: IInvoiceProducts[];
}
