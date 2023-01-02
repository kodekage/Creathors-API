import { Injectable } from '@nestjs/common';
import { format } from 'date-fns';
import * as randomString from 'randomstring';
import { Readable } from 'stream';

@Injectable()
export class Helpers {
  public sluggify(text: string, seperator: string): string {
    const slug = text.split(seperator).join('-').toLowerCase();

    return slug;
  }

  public getPaginationOffset(pageNumber: number, pageSize: number) {
    return (pageNumber - 1) * pageSize;
  }

  public setPaginationPageNumber(value: string): number {
    const pageNumber = value ? Number(value) : 1;

    return pageNumber <= 0 ? 1 : pageNumber;
  }

  public setPaginationPageSize(value: string) {
    // 10 is the default array size for requests without pagonation filters
    const pageSize = value ? Number(value) : 10;

    return pageSize >= 0 ? pageSize : 1;
  }

  public generateTransactionReference(): string {
    return randomString.generate({
      length: 15,
      capitalization: 'uppercase',
      charset: 'alphanumeric',
    });
  }

  public generateTransferReference(): string {
    const ref = randomString.generate({
      length: 16,
      capitalization: 'uppercase',
      charset: 'alphanumeric',
    });

    return process.env.NODE_ENV !== 'production' ? `${ref}_PMCKDU_1` : ref;
  }

  public generateUniqueId(): string {
    return randomString.generate({
      length: 15,
      capitalization: 'lowercase',
      charset: 'alphanumeric',
    });
  }

  public creditUser(
    balance: number,
    creditAmount: number,
    serviceCharge: number,
  ): number {
    const balanceInCent = balance * 100;
    const creditAmountInCent = creditAmount * 100;
    const serviceChargeInCent = serviceCharge * 100;

    return (balanceInCent + creditAmountInCent - serviceChargeInCent) / 100;
  }

  public debitUser(
    balance: number,
    debitAmount: number,
    serviceCharge: number,
  ): number {
    const balanceInCent = balance * 100;
    const debitAmountInCent = debitAmount * 100;
    const serviceChargeInCent = serviceCharge * 100;

    return (balanceInCent - debitAmountInCent - serviceChargeInCent) / 100;
  }

  public toCent(amount: number): number {
    return amount * 100;
  }

  public bufferToStream(buffer: Buffer): Readable {
    const readable = new Readable({
      read() {
        this.push(buffer);
        this.push(null);
      },
    });
    return readable;
  }

  public percentageChange(initialValue: number, currentValue: number): number {
    const result = (currentValue - initialValue) / 100;

    return result;
  }

  public getLastWeeksDate(): Date {
    const now = new Date();

    return new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
  }

  public getLastMonthDate(): Date {
    const now = new Date();

    return new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);
  }

  public formatDate(date: Date): string {
    return format(date, 'yyyy-MM-dd');
  }
}
