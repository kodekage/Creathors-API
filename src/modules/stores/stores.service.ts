import { Injectable } from '@nestjs/common';
import { Status } from '@prisma/client';
import { CreateStoreDto } from 'src/dtos/stores.dto';
import { IStoresService } from 'src/interfaces/iStoresService';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { CreateStoreResponse } from 'src/lib/responses/stores.response';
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
}
