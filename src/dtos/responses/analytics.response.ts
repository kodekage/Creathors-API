import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsNotEmptyObject,
  IsNumber,
  IsString,
  ValidateNested,
} from 'class-validator';

class Analytics {
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ description: 'Amount' })
  public totalAmount: number;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Amount currency code' })
  public currency: string;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ description: 'Percentage change' })
  public percentageChange: number;
}

// TODO: Add affiliates, store analytics when ready
export class UserAnalyticsResponse {
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => Analytics)
  @ApiProperty({ description: 'User Tips analytics' })
  public tips: Analytics;

  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => Analytics)
  @ApiProperty({ description: 'User Stores analytics' })
  public stores: Analytics;

  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => Analytics)
  @ApiProperty({ description: 'User Tips analytics' })
  public balance: Analytics;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ description: 'total service amount' })
  public totalAmount: number;
}
