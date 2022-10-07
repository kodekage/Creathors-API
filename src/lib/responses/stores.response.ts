import { ApiProperty, PickType } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { CreateStoreDto } from 'src/dtos/stores.dto';

export class CreateStoreResponse extends PickType(CreateStoreDto, [
  'name',
  'description',
  'currencyId',
] as const) {
  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({ description: 'Store ID' })
  public readonly id: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Store uniqueId' })
  public uniqueId: string;

  @IsDateString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Store creation date' })
  public createdAt: Date;

  @IsDateString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Store update date' })
  public updatedAt: Date;
}
