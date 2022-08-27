import { HttpService } from '@nestjs/axios';
import { BadRequestException, Injectable } from '@nestjs/common';
import { AxiosResponse } from 'axios';
import { PinoLogger } from 'nestjs-pino';
import { IPaymentProvider } from 'src/interfaces/iPaymentProvider';
import { VerifyBankAccountResponse } from 'src/lib/responses/paymentProviders.response';

interface FLWAccountVerificationResponse {
  account_number: string;
  account_name: string;
}

@Injectable()
export class FlutterwaveService implements IPaymentProvider {
  private readonly logContext: (functionName: string) => string;

  constructor(
    private readonly httpService: HttpService,
    private readonly logger: PinoLogger,
  ) {
    this.logContext = (functionName: string): string => {
      return `flutterwave-service.${functionName}`;
    };
  }

  public async verifyBankAccount(
    accountNumber: string,
    bankCode: string,
  ): Promise<VerifyBankAccountResponse> {
    const payload = {
      account_number: accountNumber,
      account_bank: bankCode,
    };
    try {
      const response: AxiosResponse<{ data: FLWAccountVerificationResponse }> =
        await this.httpService.post('/accounts/resolve', payload).toPromise();

      return {
        accountName: response.data.data.account_name,
        accountNumber: response.data.data.account_number,
      };
    } catch (error) {
      this.logger.error({
        method: this.logContext('verifyBankAccount'),
        error,
      });
      throw new BadRequestException(error);
    }
  }
}
