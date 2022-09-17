import { Module } from '@nestjs/common';
import { SharedModule } from 'src/modules/shared.module';
import { WalletsController } from './wallets.controller';
import { WalletsService } from './wallets.service';

@Module({
  imports: [SharedModule],
  controllers: [WalletsController],
  providers: [WalletsService],
})
export class WalletsModule {}
