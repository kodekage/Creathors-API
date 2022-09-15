import { ApiProperty, PickType } from '@nestjs/swagger';
import { Status } from '@prisma/client';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
} from 'class-validator';
import { PaginationFilterDto } from './pagination.dto';

export class CreateTipLinkDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Tip link name' })
  @Matches(/^[A-Za-z0-9 ]+$/, { message: 'Special characters not allowed' })
  public name: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Tip link description' })
  public description: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Tip link supported currency' })
  public currencyId: string;
}

export class EditTipLinkDto extends PickType(CreateTipLinkDto, [
  'description',
  'name',
] as const) {
  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({ description: 'Tip link identifier' })
  public id: string;
}

export class TipLinkIdDto {
  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({ description: 'Tip link identifier' })
  public id: string;
}

export class VerifyTipLinkDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'User name' })
  public userName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'User tip link slug' })
  public linkSlug: string;
}

export class TipLinksFilterDto extends PaginationFilterDto {
  @IsString()
  @IsOptional()
  @ApiProperty({ description: 'Tip link visibility status' })
  public readonly status?: Status;

  @IsString()
  // @IsNotEmpty()
  @IsOptional()
  @ApiProperty({ description: 'Tip link search name' })
  public readonly search?: string;
}

export class TipLinkTransactionsFilterDto extends PaginationFilterDto {}
