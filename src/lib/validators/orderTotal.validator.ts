import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';
import { OrderItemDTO, StoreOrderDto } from 'src/dtos/orders.dto';

export function ValidateTotalOrderAmount(
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'validateTotalOrderAmount',
      target: object.constructor,
      propertyName: propertyName,
      options: {
        ...validationOptions,
        message: 'Incorrect total order amount',
      },
      validator: {
        validate(value: number, args: ValidationArguments) {
          const orderItems = (args.object as StoreOrderDto)[
            'orderItems'
          ] as OrderItemDTO[];

          const orderTotal = orderItems.reduce(
            (prev, cur) => prev + cur.quantity * cur.price,
            0,
          );

          return value === orderTotal;
        },
      },
    });
  };
}
