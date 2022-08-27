import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';
import { ForbiddenException, Injectable } from '@nestjs/common';
import { IJwtSecret } from 'src/interfaces/iJwtSecrets';
import { ConfigService } from '@nestjs/config';
import { DecodedJwt } from 'src/types/auth';

@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(protected configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey:
        configService.get<IJwtSecret>('jwtSecret').refreshTokenSecret,
      passReqToCallback: true,
    });
  }

  validate(req: Request, payload: DecodedJwt): DecodedJwt {
    const refreshToken = req
      ?.get('authorization')
      ?.replace('Bearer', '')
      .trim();

    if (!refreshToken) throw new ForbiddenException('Refresh token malformed');

    return {
      ...payload,
    };
  }
}
