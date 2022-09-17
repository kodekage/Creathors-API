import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsNotEmptyObject,
  ValidateNested,
  IsUUID,
} from 'class-validator';
import { Income } from './tips.response';

export class GetWalletResponse {
  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({ description: 'Wallet ID' })
  public readonly id: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Wallet type' })
  public readonly walletType: string;

  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => Income)
  @ApiProperty({ description: 'wallet total earning' })
  public income: Income;
}
