import { Injectable } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import { IAnalyticsService } from 'src/interfaces/iAnalyticsService';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';

@Injectable()
export class AnalyticsService implements IAnalyticsService {
  private readonly logContext: (functionName: string) => string;

  constructor(
    private prismaRepository: PrismaRepository,
    private logger: PinoLogger,
  ) {
    this.logContext = (functionName: string): string => {
      return `analytics-service.${functionName}`;
    };
  }

  public async userAnalytics(userId: string): Promise<any> {
    // const [userTipLink] = await this.prismaRepository.$transaction([
    //   this.prismaRepository.userTipLink.findMany({
    //     where: { userId },
    //   }),
    // ]);
    return;
  }
}
