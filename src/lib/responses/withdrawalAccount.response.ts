import { ApiProperty, PickType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsNotEmptyObject, IsString } from 'class-validator';
import { WithdrawalAccountDto } from 'src/dtos/account.dto';

export class Curreny {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Currency code' })
  public readonly code: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Currency symbol' })
  public readonly symbol: string;
}

export class WithdrawalAccountResponse extends PickType(WithdrawalAccountDto, [
  'bankCode',
  'bankName',
  'name',
  'number',
]) {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Withdrawal account id' })
  public readonly id: string;

  @IsNotEmptyObject()
  @Type(() => Curreny)
  @ApiProperty({ description: 'Withdrawal account currency' })
  public currency: Curreny;
}
