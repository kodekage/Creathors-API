import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OrderStatus, Prisma, Status } from '@prisma/client';
import {
  CreateStoreDto,
  CreateStoreProductDto,
  StoreOrdersFilterDto,
  // EditStoreProductDetails,
  StoreProductsFilterDto,
  StoresFilterDto,
} from 'src/dtos/stores.dto';
import { IServiceUrlsConfiguration } from 'src/interfaces/iServiceUrlsConfiguration';
import { IStoresService } from 'src/interfaces/iStoresService';
import { GoogleCloudStorageRepository } from 'src/lib/repositories/mediaProcessor/gcloudStorage.repository';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { PaginationResponse } from 'src/dtos/responses/pagination.response';
import {
  CreateStoreProductResponse,
  CreateStoreResponse,
  GetStoresResponse,
  PublicStoreDetailResponse,
  PublicStoreProductDetails,
  PublicStoreProducts,
  StoreDetailResponse,
  StoreProduct,
  StoreProductDetails,
} from 'src/dtos/responses/stores.response';
import { Helpers } from 'src/lib/services/helpers';
import { GetStoreOrdersResponse } from 'src/dtos/responses/orders.response';

@Injectable()
export class StoresService implements IStoresService {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly helper: Helpers,
    private configService: ConfigService,
    private mediaProcessor: GoogleCloudStorageRepository,
  ) {}

  public async createStore(
    userId: string,
    data: CreateStoreDto,
  ): Promise<CreateStoreResponse> {
    const result = await this.prismaRepository.store.create({
      data: {
        name: data.name,
        description: data.description,
        currencyId: data.currencyId,
        status: Status.ENABLED,
        uniqueId: this.helper.generateUniqueId(),
        userId,
      },
    });

    return {
      id: result.id,
      name: result.name,
      description: result.description,
      uniqueId: result.uniqueId,
      currencyId: result.currencyId,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    };
  }

  public async editStore(
    storeId: string,
    data: CreateStoreDto,
  ): Promise<CreateStoreResponse> {
    const result = await this.prismaRepository.store.update({
      where: { id: storeId },
      data: {
        name: data.name,
        description: data.description,
        currencyId: data.currencyId,
      },
    });

    return {
      id: result.id,
      name: result.name,
      description: result.description,
      uniqueId: result.uniqueId,
      currencyId: result.currencyId,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    };
  }

  public async getStores(
    userId: string,
    filter: StoresFilterDto,
  ): Promise<PaginationResponse<GetStoresResponse[]>> {
    const pageNumber = this.helper.setPaginationPageNumber(filter?.pageNumber);
    const pageSize = this.helper.setPaginationPageSize(filter?.pageSize);

    // Offset pagination
    const [count, result] = await this.prismaRepository.$transaction([
      this.prismaRepository.store.count({
        where: {
          userId,
          status: filter?.status ? filter.status : undefined,
          name: {
            search: filter?.search ? filter.search : undefined,
          },
        },
      }),
      this.prismaRepository.store.findMany({
        skip: this.helper.getPaginationOffset(pageNumber, pageSize),
        take: pageSize,
        where: {
          userId,
          status: filter?.status ? filter.status : undefined,
          name: {
            search: filter?.search ? filter.search : undefined,
          },
        },
        orderBy: { createdAt: 'desc' },
        include: { currency: true },
      }),
    ]);

    const data = result.map((item) => ({
      id: item.id,
      name: item.name,
      totalOrders: item.totalOrders,
      income: { amount: item.income.toNumber(), currency: item.currency?.code },
      status: item.status,
    }));

    return { data, count };
  }

  public async createStoreProduct(
    storeId: string,
    data: CreateStoreProductDto & {
      productImages?: Express.Multer.File[];
      productFiles?: Express.Multer.File[];
    },
  ): Promise<CreateStoreProductResponse> {
    let productImageUrls: string[];
    let productFileUrls: string[];
    const uniqueId = this.helper.generateUniqueId();

    if (data.productImages?.length > 0) {
      productImageUrls = await Promise.all(
        data.productImages.map(async (image) => {
          const response = await this.mediaProcessor.uploadFile(
            image,
            uniqueId,
          );

          return response.url;
        }),
      );
    }

    if (data.productFiles?.length > 0) {
      productFileUrls = await Promise.all(
        data.productFiles.map(async (file) => {
          const response = await this.mediaProcessor.uploadFile(file, uniqueId);

          return response.url;
        }),
      );
    }

    const result = await this.prismaRepository.storeProducts.create({
      data: {
        storeId,
        name: data.name,
        description: data.description,
        price: new Prisma.Decimal(data.price),
        inStock: Number(data.quantity) > 0,
        uniqueId,
        type: data.productType,
        quantity: Number(data.quantity || 1), // Digital products don't need multiple quantities
        visibiltiy: true,
        categories: data.categories ? data.categories : undefined,
        productFiles: {
          createMany: {
            data: productFileUrls?.map((url) => ({ url })) || [],
          },
        },
        productImages: {
          createMany: {
            data: productImageUrls?.map((url) => ({ url })) || [],
          },
        },
      },
    });

    return {
      id: result.id,
      inStock: result.inStock,
      name: result.name,
      quantity: result.quantity,
      uniqueId: result.uniqueId,
      price: result.price.toNumber(),
      description: result.description,
      productType: result.type,
      visibility: result.visibiltiy,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    };
  }

  public async getStoreProducts(
    storeId: string,
    filter?: StoreProductsFilterDto,
  ): Promise<PaginationResponse<StoreProduct[]>> {
    const pageNumber = this.helper.setPaginationPageNumber(filter?.pageNumber);
    const pageSize = this.helper.setPaginationPageSize(filter?.pageSize);

    // Offset pagination
    const [count, result, store] = await this.prismaRepository.$transaction([
      this.prismaRepository.storeProducts.count({
        where: {
          storeId,
          name: {
            search: filter?.search ? filter.search : undefined,
          },
        },
      }),
      this.prismaRepository.storeProducts.findMany({
        skip: this.helper.getPaginationOffset(pageNumber, pageSize),
        take: pageSize,
        where: {
          storeId,
          name: {
            search: filter?.search ? filter.search : undefined,
          },
        },
        orderBy: { createdAt: 'desc' },
        include: { productImages: true },
      }),
      this.prismaRepository.store.findFirst({
        where: { id: storeId },
        include: { currency: true },
      }),
    ]);

    const data = result.map((item) => ({
      id: item.id,
      name: item.name,
      productType: item.type,
      inStock: item.quantity,
      display: item.visibiltiy,
      price: { amount: item.price.toNumber(), currency: store.currency.code },
      productImageUrl: item.productImages[0]?.url, // returns the first product image
    }));

    return { data, count };
  }

  public async getPublicStoreProducts(
    uniqueId: string,
    filter?: StoreProductsFilterDto,
  ): Promise<PaginationResponse<PublicStoreProducts[]>> {
    const pageNumber = this.helper.setPaginationPageNumber(filter?.pageNumber);
    const pageSize = this.helper.setPaginationPageSize(filter?.pageSize);

    const store = await this.prismaRepository.store.findFirst({
      where: { uniqueId },
      include: { currency: true },
    });

    // Offset pagination
    const [count, result] = await this.prismaRepository.$transaction([
      this.prismaRepository.storeProducts.count({
        where: {
          storeId: store.id,
          visibiltiy: true,
          name: {
            search: filter?.search ? filter.search : undefined,
          },
        },
      }),
      this.prismaRepository.storeProducts.findMany({
        skip: this.helper.getPaginationOffset(pageNumber, pageSize),
        take: pageSize,
        where: {
          storeId: store.id,
          visibiltiy: true,
          name: {
            search: filter?.search ? filter.search : undefined,
          },
        },
        orderBy: { createdAt: 'desc' },
        include: { productImages: true },
      }),
    ]);

    const data = result.map((item) => ({
      id: item.id,
      name: item.name,
      productType: item.type,
      inStock: item.quantity,
      price: { amount: item.price.toNumber(), currency: store.currency.code },
      productImageUrls: item.productImages.map((p) => ({
        id: p.id,
        url: p.url,
      })),
      uniqueId: item.uniqueId,
      categories: item.categories,
      description: item.description,
    }));

    return { data, count };
  }

  public async getStoreDetail(
    storeId: string,
    userId: string,
  ): Promise<StoreDetailResponse> {
    const store = await this.prismaRepository.store.findFirst({
      where: { id: storeId, userId },
    });
    const storeUrl = `${
      this.configService.get<IServiceUrlsConfiguration>('serviceUrlConfig')
        .storeServiceUrl
    }/${store.uniqueId}`;

    return {
      uniqueId: store.uniqueId,
      name: store.name,
      storeUrl,
      description: store.description,
      currencyId: store.currencyId,
    };
  }

  public async getPublicStoreDetail(
    uniqueId: string,
  ): Promise<PublicStoreDetailResponse> {
    const store = await this.prismaRepository.store
      .findFirstOrThrow({
        where: { uniqueId },
        include: { user: true, currency: true },
      })
      .catch((error) => {
        throw new BadRequestException(error);
      });

    return {
      currency: store.currency.code,
      name: store.name,
      description: store.description,
      creator: {
        firstName: store.user.firstName,
        lastName: store.user.lastName,
        phoneNumber: store.user.phoneNumber,
        email: store.user.email,
      },
    };
  }

  public async toogleStoreProductVisibility(
    data: boolean,
    productId: string,
  ): Promise<null> {
    await this.prismaRepository.storeProducts.update({
      where: { id: productId },
      data: { visibiltiy: data },
    });

    return null;
  }

  public async deleteStoreProduct(productId: string): Promise<null> {
    const product = await this.prismaRepository.storeProducts.delete({
      where: { id: productId },
      include: { productFiles: true, productImages: true },
    });

    if (product.productFiles?.length > 0 || product.productImages?.length > 0) {
      await this.mediaProcessor.deleteProductFiles(product.uniqueId);
    }
    return null;
  }

  public async getPublicProductDetail(
    productId: string,
  ): Promise<PublicStoreProductDetails> {
    const product = await this.prismaRepository.storeProducts.findFirst({
      where: { uniqueId: productId },
      include: { productFiles: true, productImages: true, store: true },
    });

    if (!product) {
      throw new BadRequestException('Product not found');
    }

    const currency = await this.prismaRepository.currency.findFirst({
      where: { id: product.store.currencyId },
    });

    return {
      id: product.id,
      name: product.name,
      description: product.description,
      quantity: product.quantity,
      inStock: product.inStock,
      productImageUrls: product.productImages.map((item) => ({
        id: item.id,
        url: item.url,
      })),
      price: { amount: product.price.toNumber(), currency: currency.code },
      productType: product.type,
      uniqueId: product.uniqueId,
      categories: product.categories,
      store: product.store.name,
      storeUniqueId: product.store.uniqueId,
    };
  }

  public async getProductDetail(
    storeId: string,
    productId: string,
  ): Promise<StoreProductDetails> {
    const storesOrders = await this.prismaRepository.storeOrder.findMany({
      where: { storeId, status: OrderStatus.PAID },
    });

    const product = await this.prismaRepository.storeProducts.findFirst({
      where: { id: productId },
      include: { productFiles: true, productImages: true, store: true },
    });

    if (!product) {
      throw new BadRequestException('Product not found');
    }

    const currency = await this.prismaRepository.currency.findFirst({
      where: { id: product.store.currencyId },
    });

    const productOrderQuantity: number[] = await Promise.all(
      storesOrders.map(async (item) => {
        const products = await this.prismaRepository.storeOrderItem.findMany({
          where: {
            storeOrderId: item.id,
            storeProductUniqueId: product.uniqueId,
          },
        });

        return products.length;
      }),
    );

    const numberOfPurchases = productOrderQuantity.reduce(
      (prev, cur) => prev + cur,
      0,
    );
    const totalVolume = numberOfPurchases * product.price.toNumber();

    const productUrl = `${
      this.configService.get<IServiceUrlsConfiguration>('serviceUrlConfig')
        .storeServiceUrl
    }/p/${product.uniqueId}`;

    return {
      id: product.id,
      name: product.name,
      description: product.description,
      quantity: product.quantity,
      inStock: product.inStock,
      productImageUrls: product.productImages.map((item) => ({
        id: item.id,
        url: item.url,
      })),
      productFileUrls: product.productFiles.map((item) => ({
        id: item.id,
        url: item.url,
      })),
      visibility: product.visibiltiy,
      price: { amount: product.price.toNumber(), currency: currency.code },
      productType: product.type,
      uniqueId: product.uniqueId,
      categories: product.categories,
      numberOfPurchases,
      totalVolume,
      productUrl,
    };
  }

  public async editStoreProductDetails(
    productId: string,
    data: CreateStoreProductDto,
  ): Promise<null> {
    await this.prismaRepository.storeProducts.update({
      where: { id: productId },
      data: {
        name: data.name,
        description: data.description,
        type: data.productType,
        categories: data.categories,
        price: data.price,
        inStock: Number(data.quantity) > 0,
        quantity: Number(data.quantity),
      },
    });

    return null;
  }

  public async getStoreOrders(
    storeId: string,
    filter: StoreOrdersFilterDto,
  ): Promise<PaginationResponse<GetStoreOrdersResponse[]>> {
    const pageNumber = this.helper.setPaginationPageNumber(filter?.pageNumber);
    const pageSize = this.helper.setPaginationPageSize(filter?.pageSize);

    const [count, result] = await this.prismaRepository.$transaction([
      this.prismaRepository.storeOrder.count({
        where: {
          storeId,
        },
      }),
      this.prismaRepository.storeOrder.findMany({
        skip: this.helper.getPaginationOffset(pageNumber, pageSize),
        take: pageSize,
        where: {
          storeId,
        },
        orderBy: { createdAt: 'desc' },
        include: { customer: true },
      }),
    ]);

    const data = result.map((order) => ({
      id: order.id,
      orderReference: order.reference,
      customerName: order.customer.name,
      orderDate: order.createdAt,
      totalOrderAmount: order.totalOrderAmount.toNumber(),
      orderStatus: order.status,
      productName: '',
    }));

    return { data, count };
  }
}
