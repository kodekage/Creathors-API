import { Injectable } from '@nestjs/common';
import { ICustomersService } from '../../interfaces/ICustomersService';
import { PrismaRepository } from '../../lib/repositories/prisma/prisma.repository';
import { GetCustomersResponse } from '../../dtos/responses/customers.response';
import { GetCustomersFilterDto } from '../../dtos/customer.dto';
import { Helpers } from '../../lib/services/helpers';
import { PaginationResponse } from '../../dtos/responses/pagination.response';
import { TipTransactionStatus } from '@prisma/client';

@Injectable()
export class CustomersService implements ICustomersService {
  constructor(
    private prismaRepository: PrismaRepository,
    private readonly helper: Helpers,
  ) {}

  public async getUserCustomers(
    userId: string,
    filter: GetCustomersFilterDto,
  ): Promise<PaginationResponse<GetCustomersResponse[]>> {
    const pageNumber = this.helper.setPaginationPageNumber(filter?.pageNumber);
    const pageSize = this.helper.setPaginationPageSize(filter?.pageSize);
    const customers = new Set<string>();

    // Offset pagination
    const [successfulStoreCustomers, successfulTipCustomers] =
      await this.prismaRepository.$transaction([
        this.prismaRepository.storeTransactions.findMany({
          skip: this.helper.getPaginationOffset(pageNumber, pageSize),
          take: pageSize,
          where: {
            userId,
            status: TipTransactionStatus.SUCCESSFUL,
          },
          orderBy: { createdAt: 'desc' },
          include: { customer: true },
        }),
        this.prismaRepository.tipTransaction.findMany({
          skip: this.helper.getPaginationOffset(pageNumber, pageSize),
          take: pageSize,
          where: {
            userId,
            status: TipTransactionStatus.SUCCESSFUL,
          },
          orderBy: { createdAt: 'desc' },
          include: { customer: true },
        }),
      ]);

    successfulStoreCustomers.forEach((c) => {
      if (c.customer !== null) {
        const data = {
          id: c.customer.id,
          name: c.customer.name,
          email: c.customer.email,
          phone: c.customer.phoneNumber,
        };

        customers.add(JSON.stringify(data));
      }
    });

    successfulTipCustomers.forEach((c) => {
      if (c.customer !== null) {
        const data = {
          id: c.customer.id,
          name: c.customer.name,
          email: c.customer.email,
          phone: c.customer.phoneNumber,
        };

        customers.add(JSON.stringify(data));
      }
    });

    const result: GetCustomersResponse[] = [...customers].map((item) => {
      if (typeof item === 'string') return JSON.parse(item);
      else if (typeof item === 'object') return item;
    });

    return { data: result, count: result.length };
  }
}
