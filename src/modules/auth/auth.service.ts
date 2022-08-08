import {
  BadRequestException,
  CACHE_MANAGER,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';
import { Cache } from 'cache-manager';
import { AuthSigninDto, AuthSignupDto } from 'src/dto/auth.dto';
import { PrismaService } from 'src/prisma.service';
import { v4 as uuidV4 } from 'uuid';

export type JwtPayload = {
  email: string;
  sub: string;
};

export type Tokens = {
  accessToken: string;
  accessTokenExpiry: number;
  refreshToken: string;
};

export type DecodedJwt = {
  sub: string;
  email: string;
  iat: number;
  exp: number;
  jti: string;
};

@Injectable()
export class AuthService {
  constructor(
    private prismaService: PrismaService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private jwtService: JwtService,
  ) {}

  public async signIn(body: AuthSigninDto) {
    const user = (await this.prismaService.user
      .findFirst({
        where: {
          email: body.email,
        },
      })
      .catch((e) => {
        throw new BadRequestException(e.message);
      })) as User;

    console.log('\n\n', 'user signed in', '\n\n');

    const tokens: Tokens = await this.generateTokens(user.id, user.email);

    return { ...user, ...tokens };
  }

  public async signUp(body: AuthSignupDto) {
    const user = this.prismaService.user
      .create({
        data: {
          name: body.name,
          email: body.email,
          password: body.password,
        },
      })
      .catch((error) => {
        throw new BadRequestException(error);
      });

    return user;
  }

  public async refreshToken(body: DecodedJwt) {
    const user = await this.prismaService.user.findFirst({
      where: { id: body.sub },
    });

    if (!user) throw new ForbiddenException('Access Denied');

    // Invalidate refresh token
    await this.cacheManager.del(body.jti);

    console.log('\n\n', 'refreshToken Generated', '\n\n');

    // generate new set of tokens
    const tokens: Tokens = await this.generateTokens(body.sub, body.email);

    return tokens;
  }

  private async generateTokens(userId: string, email: string): Promise<Tokens> {
    const jwtPayload: JwtPayload = {
      sub: userId,
      email: email,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(jwtPayload, {
        secret: 'access_token',
        expiresIn: '5m',
        jwtid: uuidV4(),
      }),
      this.jwtService.signAsync(jwtPayload, {
        secret: 'refresh_token',
        expiresIn: '7d',
        jwtid: uuidV4(),
      }),
    ]);

    const decodedRefreshToken = this.jwtService.decode(
      refreshToken,
    ) as DecodedJwt;

    const decodedAccessToken = this.jwtService.decode(
      accessToken,
    ) as DecodedJwt;

    await this.cacheManager.set(decodedRefreshToken.jti, refreshToken, {
      ttl: decodedRefreshToken.exp,
    });

    return {
      accessToken,
      accessTokenExpiry: decodedAccessToken.exp,
      refreshToken,
    };
  }
}
