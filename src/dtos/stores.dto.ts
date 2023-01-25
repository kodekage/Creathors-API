import { ApiProperty } from '@nestjs/swagger';
import { ProductTypes, Status } from '@prisma/client';
import {
  IsString,
  IsNotEmpty,
  Matches,
  IsOptional,
  IsUUID,
  IsBoolean,
} from 'class-validator';
import { PaginationFilterDto } from './pagination.dto';

export class CreateStoreDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Store name' })
  @Matches(/^[A-Za-z0-9 ]+$/, { message: 'Special characters not allowed' })
  public name: string;

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  @ApiProperty({ description: 'Store description' })
  public description?: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Store supported currency' })
  public currencyId: string;
}

export class StoresFilterDto extends PaginationFilterDto {
  @IsString()
  @IsOptional()
  @ApiProperty({ description: 'Store visibility status' })
  public readonly status?: Status;

  @IsString()
  // @IsNotEmpty()
  @IsOptional()
  @ApiProperty({ description: 'Store search name' })
  public readonly search?: string;
}

export class CreateStoreProductDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Product name' })
  @Matches(/^[A-Za-z0-9 ]+$/, { message: 'Special characters not allowed' })
  public name: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Product description' })
  public description: string;

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  @ApiProperty({ description: 'Product categories' })
  public categories?: string;

  @ApiProperty({ description: 'Product price' })
  @IsString()
  @IsNotEmpty()
  public readonly price: string;

  @ApiProperty({ description: 'Available product quantity' })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  public readonly quantity?: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Store product type' })
  public readonly productType: ProductTypes;
}

export class CreateStoreProductParamDto {
  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({ description: 'Store ID' })
  public readonly storeId: string;
}

export class StoreUniqueIdParamDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Store unique ID' })
  public readonly uniqueId: string;
}

export class ToggleStoreProductVisibilityDto {
  @IsBoolean()
  @IsNotEmpty()
  @ApiProperty({ description: 'Store product visibility' })
  public readonly display: boolean;
}
export class StoreProductIdDto {
  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({ description: 'Store product ID' })
  public readonly productId: string;
}

export class StoreProductDetailsDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Store product ID' })
  public readonly productId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Store ID' })
  public readonly storeId: string;
}

export class StoreProductsFilterDto extends PaginationFilterDto {
  @IsString()
  @IsOptional()
  @ApiProperty({ description: 'Store product search name' })
  public readonly search?: string;
}

export class StoreOrdersFilterDto extends PaginationFilterDto {}
