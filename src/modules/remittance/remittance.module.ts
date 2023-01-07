import { Module } from '@nestjs/common';
import { PaymentHandlerFactory } from 'src/factories/paymentHandler';
import { OrdersService } from '../orders/orders.service';
import { SharedModule } from '../shared.module';
import { RemittanceController } from './remittance.controller';
import { RemittanceService } from './remittance.service';

@Module({
  imports: [SharedModule],
  controllers: [RemittanceController],
  providers: [RemittanceService, PaymentHandlerFactory, OrdersService],
})
export class RemittanceModule {}
