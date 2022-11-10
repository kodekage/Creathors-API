import { Module } from '@nestjs/common';
import { WithdrawalAccountsService } from './withdrawals.service';
import { WithdrawalAccountsController } from './withdrawal.controller';
import { SharedModule } from 'src/modules/shared.module';
import { PaymentHandlerFactory } from 'src/factories/paymentHandler';

@Module({
  imports: [SharedModule],
  providers: [WithdrawalAccountsService, PaymentHandlerFactory],
  controllers: [WithdrawalAccountsController],
})
export class WithdrawalAccountsModule {}
