import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma, Status } from '@prisma/client';
import {
  CreateStoreDto,
  CreateStoreProductDto,
  StoreProductsFilterDto,
  StoresFilterDto,
} from 'src/dtos/stores.dto';
import { IServiceUrlsConfiguration } from 'src/interfaces/iServiceUrlsConfiguration';
import { IStoresService } from 'src/interfaces/iStoresService';
import { GoogleCloudStorageRepository } from 'src/lib/repositories/mediaProcessor/gcloudStorage.repository';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { PaginationResponse } from 'src/lib/responses/pagination.response';
import {
  CreateStoreProductResponse,
  CreateStoreResponse,
  GetStoresResponse,
  StoreDetailResponse,
  StoreProduct,
} from 'src/lib/responses/stores.response';
import { Helpers } from 'src/lib/services/helpers';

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
        quantity: Number(data.quantity),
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
}
