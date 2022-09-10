export interface IFlutterwaveConfiguration {
  url: string;
  secretKey: string;
  webhookSecretHash: string;
}

export interface IFlutterwaveBank {
  id: number;
  code: string;
  name: string;
}

interface Customer {
  name: string;
  email: string;
  phonenumber?: string;
  payment_description?: string;
}

// TODO: add more optional fields with time
interface PaymentMetaData {
  [x: string]: string;
  transaction_type: string;
  creathor_username: string;
}

interface Customization {
  title: string;
  description: string;
}

export interface IFlutterwaveCheckoutPayload {
  tx_ref: string;
  amount: string;
  currency: string;
  integrity_hash?: string;
  payment_options?: string;
  redirect_url: string;
  customer: Customer;
  meta: PaymentMetaData;
  customizations?: Customization;
  payment_plan?: number;
}

export interface IFlutterwaveBankVerification {
  account_number: string;
  account_name: string;
}

export interface IFlutterwaveWithdrawalTransfer {
  id: number;
  account_number: string;
  bank_code: string;
  fullname: string;
  date_created: string;
  currency: string;
  debit_currency: string;
  amount: number;
  fee: number;
  status: string;
  reference: string;
  meta: any;
  narration: string;
  approver: any;
  complete_message: string;
  requires_approval: number;
  is_approved: number;
  bank_name: string;
}

export interface IFlutterwaveWithdrawalPayload {
  [key: string]: any;
  transfer: IFlutterwaveWithdrawalTransfer;
}

export interface IFlutterwavePaymentPlan {
  amount: number;
  name: string;
  interval: string;
  currency: string;
}
