import { Request, Response } from 'express';
import { WebhookQueryDto } from 'src/dtos/webhook.dto';

export interface IVerifiedTransactionPayload {
  eventType: string;
  paymentPlan?: string;
  amount: number;
  reference: string;
  transactionId: number;
  status: string;
  currencyCode: string;
  customer: {
    name: string;
    email: string;
  };
  meta: {
    transaction_type: string;
    creathor_username: string;
    tip_link_id?: string;
    store_link_id?: string;
    affiliate_link_id?: string;
  };
}

export interface IPaymentProviderVerifiedTransactionPayload {
  amount: number;
  reference: string;
  transactionId: number;
  status: string;
  currencyCode: string;
  customer: {
    name: string;
    email: string;
  };
  meta: {
    transaction_type: string;
    creathor_username: string;
    tip_link_id?: string;
    store_link_id?: string;
    affiliate_link_id?: string;
  };
}

export interface IPaymentProviderVerifiedTransferPayload {
  transactionId: number;
  reference: string;
  amount: number;
  status: string;
  currencyCode: string;
  meta: {
    creathor_username: string;
    transaction_type: string;
    user_wallet_id: string;
  };
}

export interface IRouteHandlerParams {
  queries: WebhookQueryDto;
  body: any;
  req: Request;
  res: Response;
}

export interface IWebhookHandler {
  verifyWebhookSignature(data: IRouteHandlerParams): IRouteHandlerParams;
  cancelSubscription(
    data: IRouteHandlerParams,
  ): IRouteHandlerParams & { planId?: string };
  verifyTransaction(reqBody: any): Promise<IVerifiedTransactionPayload>;
  verifyTransfer(
    reqBody: any,
  ): Promise<IPaymentProviderVerifiedTransferPayload>;
}
