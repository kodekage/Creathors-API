import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsEmail,
  IsObject,
  ValidateNested,
} from 'class-validator';

export class StoreOrderDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  @ApiProperty({ description: 'Order currenct' })
  public currency?: string;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ description: 'Order amount' })
  public totalOrderAmount: number;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Store unique ID' })
  public readonly storeUniqueId: string;

  @ApiProperty({ description: 'Customer information' })
  @IsObject()
  @ValidateNested()
  @Type(() => CustomerDTO)
  public readonly customer: CustomerDTO;

  @ApiProperty({ description: 'Order items' })
  @IsObject()
  @ValidateNested()
  @Type(() => OrderItemDTO)
  public readonly orderItems: OrderItemDTO;

  @ApiProperty({ description: 'Customer information' })
  @IsObject()
  @IsOptional()
  @ValidateNested()
  @Type(() => CustomerDTO)
  public readonly shippingAddress?: ShippingAddressDTO;
}

class OrderItemDTO {
  @ApiProperty({ description: 'Order product id' })
  @IsString()
  @IsNotEmpty()
  public readonly productId: string;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ description: 'Product quantity' })
  public quantity: number;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ description: 'Product price' })
  public price: number;
}

class CustomerDTO {
  @ApiProperty({ description: 'First name of customer' })
  @IsString()
  @IsNotEmpty()
  public readonly firstName: string;

  @ApiProperty({ description: 'Last name of customer' })
  @IsString()
  @IsNotEmpty()
  public readonly lastName: string;

  @ApiProperty({ description: 'Email of customer' })
  @IsEmail()
  @IsNotEmpty()
  public readonly email: string;

  @ApiProperty({ description: 'Phone number of customer' })
  @IsString()
  @IsOptional()
  @IsNotEmpty()
  public readonly phone?: string;
}

class ShippingAddressDTO {
  @ApiProperty({ description: 'Order shipping address' })
  @IsString()
  @IsNotEmpty()
  public readonly address: string;

  @ApiProperty({ description: 'City/town' })
  @IsString()
  @IsNotEmpty()
  public readonly city: string;

  @ApiProperty({ description: 'State' })
  @IsString()
  @IsNotEmpty()
  public readonly state: string;

  @ApiProperty({ description: 'Country' })
  @IsString()
  @IsNotEmpty()
  public readonly country: string;

  @ApiProperty({ description: 'Postal Code' })
  @IsString()
  @IsNotEmpty()
  public readonly postalCode: string;
}
