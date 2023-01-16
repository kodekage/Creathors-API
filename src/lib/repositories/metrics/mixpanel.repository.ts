import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Mixpanel from 'mixpanel';
import { AuthSignupDto } from 'src/dtos/auth.dto';
import { MixpanelEvents } from 'src/enums/metrics';
import {
  IPaymentProviderVerifiedTransferPayload,
  IVerifiedTransactionPayload,
} from 'src/interfaces/iWebhookHandler';
import { AuthUserSignupResponse } from 'src/dtos/responses/auth.response';
import { MixPanelConfig } from 'src/types/metrics';

@Injectable()
export class MixpanelRepository {
  private mixpanel: Mixpanel.Mixpanel;

  constructor(private readonly configService: ConfigService) {
    this.mixpanel = Mixpanel.init(
      this.configService.get<MixPanelConfig>('mixPanelConfig').token,
    );
  }

  // TODO: Update metric to include stores and affiliates
  public trackUserSignup(user: AuthUserSignupResponse & AuthSignupDto) {
    this.mixpanel.track(MixpanelEvents.USER_SIGNUP, {
      distinct_id: user.id,
      user_name: user.userName,
    });

    this.mixpanel.people.set(user.id, {
      $first_name: user.firstName,
      $last_name: user.lastName,
      $created: new Date().toISOString(),
      total_tips: 0,
      total_tip_earning: 0,
      total_withdrawal: 0,
      total_withdrawal_amount: 0,
    });
  }

  public trackUserLogin(userId: string, userName: string) {
    this.mixpanel.track(MixpanelEvents.USER_LOGIN, {
      distinct_id: userId,
      user_name: userName,
    });
  }

  public trackSuccessfulUserTips(
    userId: string,
    tip: IVerifiedTransactionPayload,
  ) {
    this.mixpanel.track(MixpanelEvents.SUCCESSFUL_TIPS, {
      distinct_id: userId,
      ...tip,
    });

    this.mixpanel.people.increment(userId, {
      total_tips: 1,
      total_tip_earning: tip.amount,
    });
  }

  public trackUnsuccessfulUserTips(
    userId: string,
    tip: IVerifiedTransactionPayload,
  ) {
    this.mixpanel.track(MixpanelEvents.FAILED_TIPS, {
      distinct_id: userId,
      ...tip,
    });
  }

  public trackSuccessfulUserWithdrawals(
    userId: string,
    transfer: IPaymentProviderVerifiedTransferPayload,
  ) {
    this.mixpanel.track(MixpanelEvents.SUCCESSFUL_WITHDRAWAL, {
      distinct_id: userId,
      ...transfer,
    });

    this.mixpanel.people.increment(userId, {
      total_withdrawal: 1,
      total_withdrawal_amount: transfer.amount,
    });
  }

  public trackUnsuccessfulUserWithdrawals(
    userId: string,
    transfer: IPaymentProviderVerifiedTransferPayload,
  ) {
    this.mixpanel.track(MixpanelEvents.FAILED_WITHDRAWAL, {
      distinct_id: userId,
      amount: transfer.amount,
    });
  }

  public trackCreatedTipLink(linkId: string) {
    this.mixpanel.track(MixpanelEvents.CREATED_TIP_LINK, {
      distinct_id: linkId,
    });
  }

  public trackSuccessfulStoreOrderPayment(
    userId: string,
    payload: IVerifiedTransactionPayload,
  ) {
    this.mixpanel.track(MixpanelEvents.SUCCESSFUL_STORE_ORDER, {
      distinct_id: userId,
      ...payload,
    });
  }

  public trackUnsuccessfulStoreOrderPayment(
    userId: string,
    payload: IVerifiedTransactionPayload,
  ) {
    this.mixpanel.track(MixpanelEvents.FAILED_STORE_ORDER, {
      distinct_id: userId,
      ...payload,
    });
  }
}
