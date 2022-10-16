import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bull';
import { PinoLogger } from 'nestjs-pino';
import { IPendingTipMetaData } from 'src/interfaces/iRemittanceService';

@Injectable()
export class RemittanceQueueRepository {
  private readonly logContext: (functionName: string) => string;

  constructor(
    @InjectQueue('remittance') private remittanceQueue: Queue,
    private logger: PinoLogger,
  ) {
    this.logContext = (functionName: string): string => {
      return `remittance-queue-repository.${functionName}`;
    };
  }

  public async addTipToQueue(tip: IPendingTipMetaData) {
    this.logger.debug(
      {
        method: this.logContext('addTipToQueue'),
      },
      'Adding user tip amount to remittance queue to be settled in the next 24hrs',
    );

    const response = await this.remittanceQueue.add('pendingTips', tip, {
      delay: 86400000,
    }); // Process pending tips after 24hrs - 86400000

    this.logger.debug(
      {
        method: this.logContext('addTipToQueue'),
        response: response,
      },
      'Added to Queue',
    );

    return {};
  }
}
