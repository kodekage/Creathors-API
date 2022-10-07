import { Injectable } from '@nestjs/common';
import { Status } from '@prisma/client';
import { CreateStoreDto, StoresFilterDto } from 'src/dtos/stores.dto';
import { IStoresService } from 'src/interfaces/iStoresService';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { PaginationResponse } from 'src/lib/responses/pagination.response';
import {
  CreateStoreResponse,
  GetStoresResponse,
} from 'src/lib/responses/stores.response';
import { Helpers } from 'src/lib/services/helpers';

@Injectable()
export class StoresService implements IStoresService {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly helper: Helpers,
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
}
