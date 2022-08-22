import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IJwtSecret } from 'src/interfaces/jwt';
import { DecodedJwt } from 'src/types/auth';
import { PrismaService } from 'src/lib/services/prisma.service';

@Injectable()
export class AccessTokenStrategy extends PassportStrategy(
  Strategy,
  'jwt-access',
) {
  constructor(
    configService: ConfigService,
    private prismaService: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.get<IJwtSecret>('jwtSecret').accessTokenSecret,
    });
  }

  validate(payload: DecodedJwt): DecodedJwt {
    const user = this.prismaService.user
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
