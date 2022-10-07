import { Module } from '@nestjs/common';
import { SharedModule } from '../shared.module';
import { StoresController } from './stores.controller';
import { StoresService } from './stores.service';

@Module({
  imports: [SharedModule],
  controllers: [StoresController],
  providers: [StoresService],
})
export class StoresModule {}
