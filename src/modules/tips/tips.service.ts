import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma, Status } from '@prisma/client';
import { CreateTipLinkDto } from 'src/dtos/tips.dto';
import { ITipService } from 'src/interfaces/iTipService';
import { Helpers } from 'src/lib/constants/helpers';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { CreateTipLinkResponse } from 'src/lib/responses/tips.response';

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
}
