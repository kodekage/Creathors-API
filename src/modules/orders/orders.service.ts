import { BadRequestException, Injectable } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { PinoLogger } from 'nestjs-pino';
import { OrderItemDTO, StoreOrderDto } from 'src/dtos/orders.dto';
import { IOrdersService } from 'src/interfaces/iOrdersService';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import {
  GetStoreOrderDetailResponse,
  SaveOrderDetailsResponse,
} from 'src/dtos/responses/orders.response';
import { Helpers } from 'src/lib/services/helpers';

@Injectable()
export class OrdersService implements IOrdersService {
  private readonly logContext: (functionName: string) => string;

  constructor(
    private prismaRepository: PrismaRepository,
    private logger: PinoLogger,
    private helper: Helpers,
  ) {
    this.logContext = (functionName: string): string => {
      return `orders-service.${functionName}`;
    };
  }

  public async getOrderDetails(
    orderId: string,
  ): Promise<GetStoreOrderDetailResponse> {
    const storeOrder = await this.prismaRepository.storeOrder.findFirst({
      where: { id: orderId },
      include: { customer: true, shippingAddress: true, store: true },
    });

    const storeOrderItems = await this.prismaRepository.storeOrderItem.findMany(
      { where: { storeOrderId: orderId }, include: { storeProduct: true } },
    );

    const customer = storeOrder.customer.name.split(' ');

    return {
      orderId: storeOrder.id,
      orderReference: storeOrder.reference,
      status: storeOrder.status,
      shippingAddress: {
        address: storeOrder.shippingAddress?.address,
        city: storeOrder.shippingAddress?.city,
        state: storeOrder.shippingAddress?.state,
        country: storeOrder.shippingAddress?.country,
        postalCode: storeOrder.shippingAddress?.postalCode.toString(),
      },
      storeUniqueId: storeOrder.store.uniqueId,
      customer: {
        firstName: customer[0],
        lastName: customer[1],
        email: storeOrder.customer.email,
        phone: storeOrder.customer.phoneNumber,
      },
      totalOrderAmount: storeOrder.totalOrderAmount.toNumber(),
      currency: storeOrder.currency,
      orderItems: await Promise.all(
        storeOrderItems.map(async (item) => {
          const image = await this.prismaRepository.productImages
            .findFirstOrThrow({
              where: { productId: item.storeProduct.id },
            })
            .catch((e) => {
              throw new BadRequestException(e);
            });

          return {
            price: item.unitPrice.toNumber(),
            quantity: item.quantity,
            productUniqueId: item.storeProductUniqueId,
            name: item.storeProduct.name,
            productImageUrl: image.url,
          };
        }),
      ),
    };
  }

  public async saveOrderDetails(
    order: StoreOrderDto,
  ): Promise<SaveOrderDetailsResponse> {
    const store = await this.prismaRepository.store
      .findFirstOrThrow({
        where: { uniqueId: order.storeUniqueId },
        include: { user: true, currency: true },
      })
      .catch((error) => {
        this.logger.error(
          { method: this.logContext('saveOrderDetails') },
          'Store not found',
        );
        throw new BadRequestException(error);
      });
    const orderTotal = this.getOrderTotal(order.orderItems);

    const customer = await this.prismaRepository.customer.upsert({
      where: { email: order.customer.email },
      update: {},
      create: {
        email: order.customer.email,
        name: `${order.customer.firstName} ${order.customer.lastName}`,
        phoneNumber: order.customer.phone,
      },
      select: { id: true },
    });

    const storeOrder = await this.prismaRepository.storeOrder.create({
      data: {
        status: OrderStatus.CREATED,
        reference: this.helper.generateTransactionReference(),
        totalOrderAmount: orderTotal,
        currency: store.currency.code,
        storeId: store.id,
        customerId: customer.id,
        StoreOrderItem: {
          createMany: {
            data: order.orderItems.map((item) => ({
              quantity: item.quantity,
              unitPrice: item.price,
              storeProductUniqueId: item.productUniqueId,
            })),
          },
        },
      },
    });

    return {
      orderTotalAmount: orderTotal,
      storeId: store.id,
      currencyCode: store.currency.code,
      currencyId: store.currency.id,
      creathorUserName: store.user.userName,
      storeOrderId: storeOrder.id,
      creathorId: store.user.id,
      customerId: customer.id,
    };
  }

  private getOrderTotal(orderItems: OrderItemDTO[]): number {
    // TODO: handle properly to avoid floating point problem
    const orderTotal = orderItems.reduce(
      (prev, cur) => prev + cur.quantity * cur.price,
      0,
    );

    return orderTotal;
  }
}
