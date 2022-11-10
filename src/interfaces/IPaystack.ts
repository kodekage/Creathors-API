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
}
