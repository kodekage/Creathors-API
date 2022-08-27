import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class VerifyBankAccountResponse {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Verified user bank account name' })
  public readonly accountName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Verified user bank account number' })
  public readonly accountNumber: string;
}
