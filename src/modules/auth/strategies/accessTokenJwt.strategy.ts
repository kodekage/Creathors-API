import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IJwtSecret } from 'src/interfaces/iJwtSecrets';
import { DecodedJwt } from 'src/types/auth';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';

@Injectable()
export class AccessTokenStrategy extends PassportStrategy(
  Strategy,
  'jwt-access',
) {
  constructor(
    configService: ConfigService,
    private prismaRepository: PrismaRepository,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.get<IJwtSecret>('jwtSecret').accessTokenSecret,
    });
  }

  validate(payload: DecodedJwt): DecodedJwt {
    const user = this.prismaRepository.user
      .findFirstOrThrow({ where: { id: payload.sub } })
      .catch(() => {
        throw new UnauthorizedException();
      });

    if (!user) {
      throw new UnauthorizedException();
    }

    return payload;
  }
}
