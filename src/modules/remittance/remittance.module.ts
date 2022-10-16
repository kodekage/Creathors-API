import { Module } from '@nestjs/common';
import { SharedModule } from '../shared.module';
import { RemittanceController } from './remittance.controller';
import { RemittanceConsumer } from './remittance.queue';
import { RemittanceService } from './remittance.service';

@Module({
  imports: [SharedModule],
  controllers: [RemittanceController],
  providers: [RemittanceService, RemittanceConsumer],
})
export class RemittanceModule {}
