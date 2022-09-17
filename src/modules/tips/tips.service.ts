import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma, Status } from '@prisma/client';
import {
  CreateTipLinkDto,
  EditTipLinkDto,
  TipLinksFilterDto,
  TipLinkTransactionsFilterDto,
} from 'src/dtos/tips.dto';
import { ITipService } from 'src/interfaces/iTipService';
import { Helpers } from 'src/lib/services/helpers';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import {
  CreateTipLinkResponse,
  TipLink,
  TipLinkDetailsResponse,
  TipLinkPreview,
  TipLinkTransaction,
  VerifiyTipLinkResponse,
} from 'src/lib/responses/tips.response';
import { PaginationResponse } from 'src/lib/responses/pagination.response';

@Injectable()
export class TipsService implements ITipService {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly helper: Helpers,
  ) {}

  public async createTipLink(
    userId: string,
    data: CreateTipLinkDto,
  ): Promise<CreateTipLinkResponse> {
    const linkSlug = this.helper.sluggify(data.name, ' ');

    // Check to see if user already has the link slug
    const userTipLinkExist = await this.prismaRepository.userTipLink.findFirst({
      where: { userId, tipLink: { slug: linkSlug } },
    });

    if (userTipLinkExist)
      throw new BadRequestException('You already have this link');

    const tipLink = await this.prismaRepository.tipLink.create({
      select: {
        id: true,
        title: true,
        slug: true,
        description: true,
      },
      data: {
        title: data.name,
        slug: linkSlug,
        description: data.description,
        status: Status.ENABLED,
        userTipLinks: {
          create: {
            userId,
            income: new Prisma.Decimal(0),
            totalTips: 0,
            currencyId: data.currencyId,
          },
        },
      },
    });

    const response: CreateTipLinkResponse = {
      id: tipLink.id,
      name: tipLink.title,
      slug: tipLink.slug,
      description: tipLink.description,
    };

    return response;
  }

  public async editTipLink(
    userId: string,
    body: EditTipLinkDto,
  ): Promise<CreateTipLinkResponse> {
    const linkSlug = this.helper.sluggify(body.name, ' ');

    // Check to see if user already has the link slug
    const userTipLinkExist = await this.prismaRepository.userTipLink.findFirst({
      where: { userId, tipLink: { slug: linkSlug } },
    });

    if (userTipLinkExist)
      throw new BadRequestException('You already have this link');

    const result = await this.prismaRepository.tipLink.update({
      where: { id: body.id },
      data: {
        title: body.name,
        description: body.description,
        slug: linkSlug,
      },
    });

    return {
      id: result.id,
      name: result.title,
      description: result.description,
      slug: result.slug,
    };
  }

  public async disableTipLink(linkId: string): Promise<void> {
    await this.prismaRepository.tipLink.update({
      where: { id: linkId },
      data: { status: Status.DISABLED },
    });

    return null;
  }

  public async enableTipLink(linkId: string): Promise<void> {
    await this.prismaRepository.tipLink.update({
      where: { id: linkId },
      data: { status: Status.ENABLED },
    });

    return null;
  }

  public async getTipLinkDetail(
    linkId: string,
  ): Promise<TipLinkDetailsResponse> {
    const result = await this.prismaRepository.userTipLink.findFirst({
      where: { tipLinkId: linkId },
      select: {
        tipLink: true,
        income: true,
        currency: true,
        totalTips: true,
      },
    });

    if (!result) throw new BadRequestException('Link details not found');

    return {
      id: result.tipLink.id,
      name: result.tipLink.title,
      description: result.tipLink.description,
      slug: result.tipLink.slug,
      totalTips: result.totalTips,
      income: {
        amount: result.income.toNumber(),
        currency: result.currency?.code,
      },
      status: result.tipLink.status,
    };
  }

  public async getTipLinks(
    userId: string,
    filter?: TipLinksFilterDto,
  ): Promise<PaginationResponse<TipLink[]>> {
    const pageNumber = this.helper.setPaginationPageNumber(filter?.pageNumber);
    const pageSize = this.helper.setPaginationPageSize(filter?.pageSize);

    // Offset pagination
    const [count, result] = await this.prismaRepository.$transaction([
      this.prismaRepository.userTipLink.count({
        where: {
          userId,
          tipLink: {
            status: filter?.status ? filter.status : undefined,
            title: {
              search: filter?.search ? filter.search : undefined,
            },
          },
        },
      }),
      this.prismaRepository.userTipLink.findMany({
        skip: this.helper.getPaginationOffset(pageNumber, pageSize),
        take: pageSize,
        where: {
          userId,
          tipLink: {
            status: filter?.status ? filter.status : undefined,
            title: {
              search: filter?.search ? filter.search : undefined,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        include: { tipLink: true, currency: true },
      }),
    ]);

    const data = result.map((item) => ({
      id: item.tipLink.id,
      name: item.tipLink.title,
      totalTips: item.totalTips,
      income: { amount: item.income.toNumber(), currency: item.currency?.code },
      status: item.tipLink.status,
      createdAt: item.tipLink.createdAt,
    }));

    return { data, count };
  }

  public async getTipLinkTransactions(
    linkId: string,
    filter?: TipLinkTransactionsFilterDto,
  ): Promise<PaginationResponse<TipLinkTransaction[]>> {
    const pageNumber = this.helper.setPaginationPageNumber(filter?.pageNumber);
    const pageSize = this.helper.setPaginationPageSize(filter?.pageSize);

    const [
      oneTimeCount,
      recurringCount,
      oneTimetransactions,
      recurringTipTransaction,
    ] = await this.prismaRepository.$transaction([
      this.prismaRepository.tipTransaction.count({
        where: { tipLinkId: linkId },
      }),
      this.prismaRepository.reocurringTipTransaction.count({
        where: { tipLinkId: linkId },
      }),
      this.prismaRepository.tipTransaction.findMany({
        skip: this.helper.getPaginationOffset(pageNumber, pageSize),
        take: pageSize,
        where: { tipLinkId: linkId },
        orderBy: { createdAt: 'desc' },
        include: { customer: true, currency: true },
      }),
      this.prismaRepository.reocurringTipTransaction.findMany({
        skip: this.helper.getPaginationOffset(pageNumber, pageSize),
        take: pageSize,
        where: { tipLinkId: linkId },
        orderBy: { createdAt: 'desc' },
        include: { customer: true, currency: true },
      }),
    ]);

    const transactions = oneTimetransactions.concat(recurringTipTransaction);

    const data = transactions.map((transaction) => ({
      id: transaction.id,
      tipperName: transaction.customer.name,
      payment: {
        amount: transaction.amount.toNumber(),
        currency: transaction.currency.code,
      },
      transactionReference: transaction.reference,
      createdAt: transaction.createdAt,
    }));

    return { data, count: oneTimeCount + recurringCount };
  }

  public async getTipLinkPreview(linkId: string): Promise<TipLinkPreview> {
    const result = await this.prismaRepository.userTipLink.findFirst({
      where: { tipLinkId: linkId },
      include: { user: true, tipLink: true, currency: true },
    });

    return {
      name: result.tipLink.title,
      description: result.tipLink.description,
      userName: result.user.userName,
      currency: result.currency?.code,
    };
  }

  public async verifyTipLink(
    userName: string,
    linkSlug: string,
  ): Promise<VerifiyTipLinkResponse> {
    const result = await this.prismaRepository.userTipLink.findFirst({
      where: {
        user: { userName },
        tipLink: { slug: linkSlug, status: Status.ENABLED },
      },
      include: { user: true, tipLink: true, currency: true },
    });

    if (!result) throw new BadRequestException('Link not found');

    return {
      id: result.tipLink.id,
      name: result.tipLink.title,
      description: result.tipLink.description,
      userName: result.user.userName,
      currencyId: result.currency?.id,
    };
  }
}
