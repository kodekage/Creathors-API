import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma, Status, TipTransactionStatus } from '@prisma/client';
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
  PublicTipLinkTransaction,
  TipLink,
  TipLinkDetailsResponse,
  TipLinkPreview,
  TipLinkTransaction,
  VerifiyTipLinkResponse,
} from 'src/dtos/responses/tips.response';
import { PaginationResponse } from 'src/dtos/responses/pagination.response';
import { MixpanelRepository } from 'src/lib/repositories/metrics/mixpanel.repository';

@Injectable()
export class TipsService implements ITipService {
  constructor(
    private readonly prismaRepository: PrismaRepository,
    private readonly helper: Helpers,
    private platformMetrics: MixpanelRepository,
  ) {}

  public async createTipLink(
    userId: string,
    data: CreateTipLinkDto,
  ): Promise<CreateTipLinkResponse> {
    const linkSlug = this.helper.sluggify(data.name, ' ');

    // Check to see if user already has the link slug
    const userTipLinkExist = await this.prismaRepository.tipLink.findFirst({
      where: { userId, slug: linkSlug },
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
        userId,
        income: new Prisma.Decimal(0),
        totalTips: 0,
        currencyId: data.currencyId,
      },
    });

    // tracks created tip link
    this.platformMetrics.trackCreatedTipLink(tipLink.id);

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
    const userTipLinkExist = await this.prismaRepository.tipLink.findFirst({
      where: { userId, slug: linkSlug },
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
    const result = await this.prismaRepository.tipLink.findFirst({
      where: { id: linkId },
      include: { currency: true },
    });

    if (!result) throw new BadRequestException('Link details not found');

    return {
      id: result.id,
      name: result.title,
      description: result.description,
      slug: result.slug,
      totalTips: result.totalTips,
      income: {
        amount: result.income.toNumber(),
        currency: result.currency?.code,
      },
      status: result.status,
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
      this.prismaRepository.tipLink.count({
        where: {
          userId,
          status: filter?.status ? filter.status : undefined,
          title: {
            search: filter?.search ? filter.search : undefined,
          },
        },
      }),
      this.prismaRepository.tipLink.findMany({
        skip: this.helper.getPaginationOffset(pageNumber, pageSize),
        take: pageSize,
        where: {
          userId,
          status: filter?.status ? filter.status : undefined,
          title: {
            search: filter?.search ? filter.search : undefined,
          },
        },
        orderBy: { createdAt: 'desc' },
        include: { currency: true },
      }),
    ]);

    const data = result.map((item) => ({
      id: item.id,
      name: item.title,
      totalTips: item.totalTips,
      income: { amount: item.income.toNumber(), currency: item.currency?.code },
      status: item.status,
      createdAt: item.createdAt,
    }));

    return { data, count };
  }

  public async getTipLinkTransactions(
    linkId: string,
    filter?: TipLinkTransactionsFilterDto,
  ): Promise<PaginationResponse<TipLinkTransaction[]>> {
    const pageNumber = this.helper.setPaginationPageNumber(filter?.pageNumber);
    const pageSize = this.helper.setPaginationPageSize(filter?.pageSize);

    const [count, transactions] = await this.prismaRepository.$transaction([
      this.prismaRepository.tipTransaction.count({
        where: { tipLinkId: linkId, status: TipTransactionStatus.SUCCESSFUL },
      }),
      this.prismaRepository.tipTransaction.findMany({
        skip: this.helper.getPaginationOffset(pageNumber, pageSize),
        take: pageSize,
        where: { tipLinkId: linkId, status: TipTransactionStatus.SUCCESSFUL },
        orderBy: { createdAt: 'desc' },
        include: { customer: true, currency: true },
      }),
    ]);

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

    return { data, count };
  }

  public async getTipLinkPreview(linkId: string): Promise<TipLinkPreview> {
    const result = await this.prismaRepository.tipLink.findFirst({
      where: { id: linkId },
      include: { user: true, currency: true },
    });

    return {
      name: result.title,
      description: result.description,
      userName: result.user.userName,
      currency: result.currency?.code,
    };
  }

  public async verifyTipLink(
    userName: string,
    linkSlug: string,
  ): Promise<VerifiyTipLinkResponse> {
    const result = await this.prismaRepository.tipLink.findFirst({
      where: {
        user: { userName, blocked: false },
        slug: linkSlug,
        status: Status.ENABLED,
      },
      include: { user: true, currency: true },
    });

    if (!result) throw new BadRequestException('Link not found');

    await this.prismaRepository.tipLink.update({
      where: { id: result.id },
      data: { visits: result.visits + 1 },
    });

    return {
      id: result.id,
      name: result.title,
      description: result.description,
      userName: result.user.userName,
      currencyId: result.currency?.id,
      userFullName: `${result.user.firstName} ${result.user.lastName}`,
      userProfileUrl: result.user.profilePictureUrl,
    };
  }

  public async getPublicTipLinkTransactions(
    linkId: string,
    filter?: TipLinkTransactionsFilterDto,
  ): Promise<PaginationResponse<PublicTipLinkTransaction[]>> {
    const pageNumber = this.helper.setPaginationPageNumber(filter?.pageNumber);
    const pageSize = this.helper.setPaginationPageSize(filter?.pageSize);

    const [count, transactions] = await this.prismaRepository.$transaction([
      this.prismaRepository.tipTransaction.count({
        where: { tipLinkId: linkId, status: TipTransactionStatus.SUCCESSFUL },
      }),
      this.prismaRepository.tipTransaction.findMany({
        skip: this.helper.getPaginationOffset(pageNumber, pageSize),
        take: pageSize,
        where: { tipLinkId: linkId, status: TipTransactionStatus.SUCCESSFUL },
        orderBy: { createdAt: 'desc' },
        include: { customer: true, currency: true },
      }),
    ]);

    const data = transactions.map((transaction) => ({
      tipperName: transaction.customer.name,
      payment: {
        amount: transaction.amount.toNumber(),
        currency: transaction.currency.code,
      },
      message: transaction.message,
      createdAt: transaction.createdAt,
    }));

    return { data, count };
  }
}
