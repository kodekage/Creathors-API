import { Module } from '@nestjs/common';
import { PaymentHandlerFactory } from 'src/factories/paymentHandler';
import { SharedModule } from '../shared.module';
import { RemittanceController } from './remittance.controller';
import { RemittanceService } from './remittance.service';

@Module({
  imports: [SharedModule],
  controllers: [RemittanceController],
  providers: [RemittanceService, PaymentHandlerFactory],
})
export class RemittanceModule {}
