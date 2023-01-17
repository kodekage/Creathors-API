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
  IsArray,
} from 'class-validator';
import { ValidateTotalOrderAmount } from 'src/lib/validators/orderTotal.validator';

export class StoreOrderIdDTO {
  @ApiProperty({ description: 'Store Order ID' })
  @IsString()
  @IsNotEmpty()
  public readonly storeOrderId: string;
}

export class OrderItemDTO {
  @ApiProperty({ description: 'Product unique id' })
  @IsString()
  @IsNotEmpty()
  public readonly productUniqueId: string;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ description: 'Product quantity' })
  public quantity: number;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ description: 'Product price' })
  public price: number;
}

export class OrderCustomerDTO {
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

export class ShippingAddressDTO {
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

export class StoreOrderDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  @ApiProperty({ description: 'Order currency' })
  public currency?: string;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ description: 'Order amount' })
  @ValidateTotalOrderAmount()
  public totalOrderAmount: number;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Store unique ID' })
  public readonly storeUniqueId: string;

  @ApiProperty({ description: 'Customer information' })
  @IsObject()
  @IsNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => OrderCustomerDTO)
  public readonly customer: OrderCustomerDTO;

  @ApiProperty({
    description: 'Order items',
    type: OrderItemDTO,
    isArray: true,
  })
  @IsArray()
  @IsNotEmpty()
  @Type(() => OrderItemDTO)
  public readonly orderItems: OrderItemDTO[];

  @ApiProperty({ description: 'Customer delivery address' })
  @IsObject()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => ShippingAddressDTO)
  public readonly shippingAddress?: ShippingAddressDTO;
}
