import { OrderStatus } from '@prisma/client';
import {
  OrderCustomerDTO,
  OrderItemDTO,
  ShippingAddressDTO,
} from '../orders.dto';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ValidateTotalOrderAmount } from '../../lib/validators/orderTotal.validator';

export class SaveOrderDetailsResponse {
  public readonly storeId: string;
  public readonly creathorUserName: string;
  public readonly currency: string;
  public readonly orderTotalAmout: number;
  public readonly storeOrderId: string;
}

export class GetStoreOrdersResponse {
  public readonly id: string;
  public readonly productName: string;
  public readonly customerName: string;
  public readonly orderReference: string;
  public readonly orderStatus: OrderStatus;
  public readonly orderDate: Date;
  public readonly totalOrderAmount: number;
}

export class GetStoreOrderDetailResponse {
  @ApiProperty({ description: 'Order id' })
  @IsString()
  @IsNotEmpty()
  public readonly orderId: string;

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
