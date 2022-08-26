import { Module } from '@nestjs/common';
import { WithdrawalAccountsService } from './withdrawals.service';
import { WithdrawalAccountsController } from './withdrawalAccounts.controller';
import { SharedModule } from 'src/modules/shared.module';

@Module({
  imports: [SharedModule],
  providers: [WithdrawalAccountsService],
  controllers: [WithdrawalAccountsController],
})
export class WithdrawalAccountsModule {}
