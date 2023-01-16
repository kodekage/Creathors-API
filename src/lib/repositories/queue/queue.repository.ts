import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bull';
import { PinoLogger } from 'nestjs-pino';
import { IPendingTipMetaData } from 'src/interfaces/iRemittanceService';
import { QueueRedisConfig } from 'src/types/redis';

@Injectable()
export class RemittanceQueueRepository {
  private readonly logContext: (functionName: string) => string;

  constructor(
    @InjectQueue('remittance') private remittanceQueue: Queue,
    private logger: PinoLogger,
    private configService: ConfigService,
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
      delay:
        this.configService.get<QueueRedisConfig>('queueRedisConfig')
          .remittanceQueueDelay,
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

  public async addOrderPaymentToQueue(order: IPendingTipMetaData) {
    this.logger.debug(
      {
        method: this.logContext('addOrderPaymentToQueue'),
      },
      'Adding paid order amount to remittance queue to be settled in the next 24hrs',
    );

    const response = await this.remittanceQueue.add(
      'pendingOrderPayment',
      order,
      {
        delay:
          this.configService.get<QueueRedisConfig>('queueRedisConfig')
            .remittanceQueueDelay,
      },
    ); // Process pending tips after 24hrs - 86400000

    this.logger.debug(
      {
        method: this.logContext('addOrderPaymentToQueue'),
        response: response,
      },
      'Added to Queue',
    );

    return {};
  }
}
