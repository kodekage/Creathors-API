import { Module } from '@nestjs/common';
import { SharedModule } from '../shared.module';
import { RemittanceController } from './remittance.controller';
import { RemittanceService } from './remittance.service';

@Module({
  imports: [SharedModule],
  controllers: [RemittanceController],
  providers: [RemittanceService],
})
export class RemittanceModule {}
