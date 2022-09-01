import { ApiProperty, PickType } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { PaginationFilterDto } from './pagination.dto';

export class CreateTipLinkDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Tip link name' })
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

export class TipLinksFilterDto extends PaginationFilterDto {}

export class TipLinkTransactionsFilterDto extends PaginationFilterDto {}
