import { Customer, PaymentMetaData } from './iPaymentProvider';

export interface IPaystackBankVerification {
  account_number: string;
  account_name: string;
}

export interface IPaystackBank {
  name: string;
  slug: string;
  code: string;
  longcode: string;
  gateway: unknown;
  pay_with_bank: boolean;
  active: boolean;
  is_deleted: boolean;
  country: string;
  currency: string;
  type: string;
  id: number;
  createdAt: string;
  updatedAt: string;
}

export interface IPaystackCheckoutPayload {
  reference: string;
  amount: string;
  email: string;
  currency: string;
  callback_url: string;
  metadata: {
    trnx: PaymentMetaData;
    customer: Customer;
  };
  plan?: string;
}
export interface IPaystackTransfers {
  source: string;
  recipient: string;
  reason: string;
  amount: number;
  currency: string;
  reference: string;
}

export interface ICreatePaystackTransferRecipient {
  type: string;
  name: string;
  account_number: string;
  bank_code: string;
  currency: string;
  metadata: PaymentMetaData;
}

export interface IPaystackTransferRecipientResponse {
  recipient_code: string;
}
