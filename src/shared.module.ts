import { CacheModule, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Module({
  imports: [CacheModule.register()],
  providers: [PrismaService],
  exports: [PrismaService, CacheModule],
})
export class SharedModule {}
