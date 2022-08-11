import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IJwtSecret } from 'src/interfaces/jwt';
import { DecodedJwt } from 'src/types/auth';

@Injectable()
export class AccessTokenStrategy extends PassportStrategy(
  Strategy,
  'jwt-access',
) {
  constructor(protected readonly configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.get<IJwtSecret>('jwtSecret').accessTokenSecret,
    });
  }

  validate(payload: DecodedJwt): DecodedJwt {
    return payload;
  }
}
