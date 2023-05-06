import { ApiProperty, PickType } from '@nestjs/swagger';
import { Status } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNotEmptyObject,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { CreateStoreDto, CreateStoreProductDto } from 'src/dtos/stores.dto';
import { Income } from './tips.response';
import { StoreCreator } from './users.response';

export class ProductPrice {
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ description: 'Product amount' })
  public amount: number;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Product currency code' })
  public currency: string;
}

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

export class GetStoresResponse extends PickType(CreateStoreResponse, [
  'name',
  'id',
] as const) {
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => Income)
  @ApiProperty({ description: 'Store income' })
  public income: Income;

  @IsEnum(Status)
  @IsNotEmpty()
  @ApiProperty({ description: 'Store status enum' })
  public status: Status;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ description: 'Total store orders' })
  public totalOrders: number;
}

export class CreateStoreProductResponse extends PickType(
  CreateStoreProductDto,
  ['name', 'description', 'productType'] as const,
) {
  @ApiProperty({ description: 'Product price' })
  @IsNumber()
  @IsNotEmpty()
  public readonly price: number;

  @ApiProperty({ description: 'Available product quantity' })
  @IsNumber()
  @IsNotEmpty()
  public readonly quantity: number;

  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({ description: 'Product ID' })
  public readonly id: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Store uniqueId' })
  public uniqueId: string;

  @IsBoolean()
  @IsNotEmpty()
  @ApiProperty({ description: 'Product availability for sale' })
  public inStock: boolean;

  @IsBoolean()
  @IsNotEmpty()
  @ApiProperty({ description: 'Product visibility' })
  public visibility: boolean;

  @IsDateString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Store creation date' })
  public createdAt: Date;

  @IsDateString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Store update date' })
  public updatedAt: Date;
}

export class StoreProduct extends PickType(CreateStoreProductResponse, [
  'id',
  'name',
  'productType',
] as const) {
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => ProductPrice)
  @ApiProperty({ description: 'product price' })
  public price: ProductPrice;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ description: 'Amount of products in stock' })
  public inStock: number;

  @IsBoolean()
  @IsNotEmpty()
  @ApiProperty({ description: 'Product visibility' })
  public display: boolean;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Store product image url' })
  public productImageUrl: string;
}

export class PublicStoreProducts extends PickType(StoreProduct, [
  'id',
  'name',
  'price',
  'inStock',
  'productType',
] as const) {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Product description' })
  public description: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Product uniqueId' })
  public uniqueId: string;

  @IsArray()
  @Type(() => ProductAssets)
  @IsNotEmpty()
  @ApiProperty({ description: 'Store product image urls' })
  public productImageUrls: ProductAssets[];

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  @ApiProperty({ description: 'Product categories' })
  public categories: string;
}

export class StoreDetailResponse extends PickType(CreateStoreResponse, [
  'uniqueId',
  'name',
  'description',
  'currencyId',
] as const) {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Store url' })
  public storeUrl: string;
}

export class PublicStoreDetailResponse extends PickType(CreateStoreResponse, [
  'name',
  'description',
] as const) {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Store supported currency' })
  public currency: string;

  @ApiProperty({ description: 'Store creator' })
  @IsObject()
  @ValidateNested()
  @Type(() => StoreCreator)
  public readonly creator: StoreCreator;
}

class ProductAssets {
  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({ description: 'Asset ID' })
  public id: string;

  @IsUrl()
  @IsNotEmpty()
  @ApiProperty({ description: 'Asset url' })
  public url: string;
}

export class StoreProductDetails extends PickType(CreateStoreProductResponse, [
  'id',
  'description',
  'name',
  'description',
  'inStock',
  'visibility',
  'productType',
  'quantity',
  'uniqueId',
] as const) {
  @IsArray()
  @Type(() => ProductAssets)
  @IsNotEmpty()
  @ApiProperty({ description: 'Store product image urls' })
  public productImageUrls: ProductAssets[];

  @IsArray()
  @Type(() => ProductAssets)
  @IsNotEmpty()
  @IsOptional()
  @ApiProperty({ description: 'Store product file urls' })
  public productFileUrls?: ProductAssets[];

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  @ApiProperty({ description: 'Product categories' })
  public categories: string;

  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => ProductPrice)
  @ApiProperty({ description: 'product price' })
  public price: ProductPrice;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ description: 'Number of product purchase' })
  public numberOfPurchases: number;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ description: 'Total product purchase volume' })
  public totalVolume: number;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Product URL' })
  public productUrl: string;
}

export class PublicStoreProductDetails extends PickType(
  CreateStoreProductResponse,
  [
    'id',
    'description',
    'name',
    'description',
    'inStock',
    'productType',
    'quantity',
    'uniqueId',
  ] as const,
) {
  @IsArray()
  @Type(() => ProductAssets)
  @IsNotEmpty()
  @ApiProperty({ description: 'Store product image urls' })
  public productImageUrls: ProductAssets[];

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  @ApiProperty({ description: 'Product categories' })
  public categories: string;

  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => ProductPrice)
  @ApiProperty({ description: 'product price' })
  public price: ProductPrice;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Product store' })
  public store: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Product store id' })
  public storeUniqueId: string;
}
