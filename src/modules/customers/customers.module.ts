import { Module } from '@nestjs/common';
import { CustomersController } from './customers.controller';
import { CustomersService } from './customers.service';
import { SharedModule } from '../shared.module';

@Module({
  imports: [SharedModule],
  controllers: [CustomersController],
  providers: [CustomersService],
})
export class CustomersModule {}
