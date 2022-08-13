import {
  BadRequestException,
  CACHE_MANAGER,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '@prisma/client';
import * as argon2 from 'argon2';
import * as crypto from 'crypto';
import { Cache } from 'cache-manager';
import { PinoLogger } from 'nestjs-pino';
import {
  AuthForgotPasswordDto,
  AuthLogoutQueryDto,
  AuthResetPasswordDto,
  AuthResetTokenDto,
  AuthSigninDto,
  AuthSignupDto,
} from 'src/dtos/auth.dto';
import { ResponseDto } from 'src/dtos/response.dto';
import { ApiResponseStatus } from 'src/enums/apiResponseStatus';
import { PrismaService } from 'src/services/prisma.service';
import { v4 as uuidV4 } from 'uuid';
import { ConfigService } from '@nestjs/config';
import { IServiceUrlsConfiguration } from 'src/interfaces/serviceUrls';
import {
  AuthForgotPasswordResponse,
  AuthTokens,
  AuthUserSigninResponse,
  AuthUserSignupResponse,
} from 'src/responses/auth.response';
import { DecodedJwt, JwtPayload } from 'src/types/auth';
import { IJwtSecret } from 'src/interfaces/jwt';

@Injectable()
export class AuthService {
  private readonly logContext: (functionName: string) => string;

  private async generateTokens(
    userId: string,
    email: string,
  ): Promise<AuthTokens> {
    const jwtPayload: JwtPayload = {
      sub: userId,
      email: email,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(jwtPayload, {
        secret:
          this.configService.get<IJwtSecret>('jwtSecret').accessTokenSecret,
        expiresIn: '5m',
        jwtid: uuidV4(),
      }),
      this.jwtService.signAsync(jwtPayload, {
        secret:
          this.configService.get<IJwtSecret>('jwtSecret').refreshTokenSecret,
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

  constructor(
    private prismaService: PrismaService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private jwtService: JwtService,
    private logger: PinoLogger,
    private configService: ConfigService,
  ) {
    this.logContext = (functionName: string): string => {
      return `auth-service.${functionName}`;
    };
  }

  public async signIn(
    body: AuthSigninDto,
  ): Promise<ResponseDto<AuthUserSigninResponse>> {
    const user = await this.prismaService.user
      .findFirstOrThrow({
        where: { email: body.email },
        select: { password: true, id: true, firstName: true, lastName: true },
      })
      .catch((error) => {
        this.logger.error(
          { method: this.logContext('signIn') },
          'User not found',
        );
        throw new NotFoundException(error);
      });

    const validPassword = await argon2.verify(user.password, body.password);

    if (!validPassword) throw new NotFoundException('invalid user');

    const tokens: AuthTokens =
      validPassword && (await this.generateTokens(user.id, body.email));

    const result: AuthUserSigninResponse = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: body.email,
      accessToken: tokens.accessToken,
      accessTokenExpiry: tokens.accessTokenExpiry,
      refreshToken: tokens.refreshToken,
    };

    return {
      status: ApiResponseStatus.SUCCESS,
      data: result,
      message: 'user logged in',
    };
  }

  public async signUp(
    body: AuthSignupDto,
  ): Promise<ResponseDto<AuthUserSignupResponse>> {
    this.logger.info(
      { method: this.logContext('signUp') },
      'Creating new user',
    );
    const hashPassword = await argon2.hash(body.password);
    const containsWithdrawalAccount = !!body.withdrawalAccount;

    const wallets = await this.prismaService.walletType.findMany({
      select: { id: true },
    });
    const defaultCurrency = await this.prismaService.currency.findFirst({
      where: { code: 'NGN' },
      select: { id: true },
    });

    const user: AuthUserSignupResponse = await this.prismaService.user.create({
      select: {
        userName: true,
        email: true,
      },
      data: {
        firstName: body.firstName,
        lastName: body.lastName,
        email: body.email,
        password: hashPassword,
        phoneNumber: body.phoneNumber,
        userName: body.userName,
        userWallets: {
          createMany: {
            data: wallets.map((wallet) => ({
              balance: new Prisma.Decimal(0),
              walletTypeId: wallet.id,
              currencyId:
                body.withdrawalAccount?.currencyId || defaultCurrency.id,
            })),
          },
        },
        withdrawalAccounts: containsWithdrawalAccount && {
          create: [
            {
              bankCode: body.withdrawalAccount?.bankCode,
              bankName: body.withdrawalAccount?.bankName,
              accountName: body.withdrawalAccount?.name,
              accountNumber: body.withdrawalAccount?.number,
              currencyId: body.withdrawalAccount?.currencyId,
            },
          ],
        },
      },
    });

    return {
      status: ApiResponseStatus.CREATED,
      data: user,
      message: 'User account created',
    };
  }

  public async refreshToken(
    body: DecodedJwt,
  ): Promise<ResponseDto<AuthTokens>> {
    const isTokenValid = await this.cacheManager.get(body.jti);

    if (!isTokenValid) throw new ForbiddenException('invalid token');

    await this.prismaService.user
      .findFirstOrThrow({
        where: { id: body.sub },
      })
      .catch((error) => {
        this.logger.error(
          { method: this.logContext('refreshToken'), error },
          'User not found',
        );
        throw new ForbiddenException('you do not have access to this resource');
      });

    // Invalidate refresh token
    await this.cacheManager.del(body.jti);

    // generate new set of tokens
    const tokens: AuthTokens = await this.generateTokens(body.sub, body.email);

    return {
      status: ApiResponseStatus.SUCCESS,
      data: tokens,
      message: 'tokens refreshed',
    };
  }

  public async logOut(query: AuthLogoutQueryDto): Promise<ResponseDto<null>> {
    const decodedToken = (await this.jwtService.decode(
      query.refreshToken,
    )) as DecodedJwt;

    // Invalidate refresh token
    await this.cacheManager.del(decodedToken.jti);

    return {
      status: ApiResponseStatus.SUCCESS,
      data: null,
      message: 'refresh token invalidated',
    };
  }

  public async forgotPassword(
    body: AuthForgotPasswordDto,
  ): Promise<ResponseDto<AuthForgotPasswordResponse>> {
    this.prismaService.user
      .findFirstOrThrow({
        where: { email: body.email },
      })
      .catch((error) => {
        this.logger.error(
          { method: this.logContext('signIn'), error },
          'User not found',
        );
        throw new NotFoundException('Email does not exist');
      });

    const token = crypto.randomBytes(16).toString('hex');
    const apiBaseUrl =
      this.configService.get<IServiceUrlsConfiguration>(
        'serviceUrlConfig',
      ).dashboardServiceUrl;
    const passwordResetUrl = `${apiBaseUrl}/auth/reset-password?token=${token}`;
    const CACHE_KEY = `PasswordReset_${token}`;

    // TODO: Add logic for notifying users about password rest link

    // cache token for 10mins
    await this.cacheManager.set(CACHE_KEY, body.email, { ttl: 60 * 10 });

    return {
      status: ApiResponseStatus.SUCCESS,
      data: { link: passwordResetUrl },
      message: 'Password reset link generated',
    };
  }

  // TODO: Notify Users when password is successfully reset
  public async resetPassword(
    query: AuthResetTokenDto,
    body: AuthResetPasswordDto,
  ): Promise<ResponseDto<null>> {
    const CACHE_KEY = `PasswordReset_${query.token}`;
    const tokenEmail: string = await this.cacheManager.get(CACHE_KEY);

    if (!tokenEmail) throw new UnauthorizedException('invalid token');
    if (body.password !== body.confirmPassword)
      throw new BadRequestException('Password mismatch');

    const newPasswordHash = await argon2.hash(body.password);

    await this.prismaService.user.update({
      where: { email: tokenEmail },
      data: {
        password: newPasswordHash,
      },
    });

    // Inavlidate token in redis
    await this.cacheManager.del(CACHE_KEY);

    return {
      status: ApiResponseStatus.SUCCESS,
      data: null,
      message: 'Password reset succeeded',
    };
  }
}
