import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class WithdrawalAccountDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'User withdrawal bank account number' })
  public number: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'User withdrawal bank code' })
  public bankCode: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'User withdrawal bank name' })
  public bankName: string;

  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({ description: 'User withdrawal bank supported currency' })
  public currencyId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'User withdrawal bank account name' })
  public name: string;
}

export class RemoveWithdrawalAccountDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Withdrawal account id' })
  public readonly id: string;
}

export class VerifyWithdrawalAccountDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'User withdrawal bank account number' })
  public accountNumber: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'User withdrawal bank code' })
  public bankCode: string;
}
