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
import * as bcrypt from 'bcrypt';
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
  AuthVerifySignupDetailsDto,
} from 'src/dtos/auth.dto';
import { v4 as uuidV4 } from 'uuid';
import { ConfigService } from '@nestjs/config';
import { IServiceUrlsConfiguration } from 'src/interfaces/iServiceUrlsConfiguration';
import {
  AuthForgotPasswordResponse,
  AuthTokens,
  AuthUserSigninResponse,
  AuthUserSignupResponse,
} from 'src/dtos/responses/auth.response';
import { DecodedJwt, JwtPayload } from 'src/types/auth';
import { IJwtSecret } from 'src/interfaces/iJwtSecrets';
import { NotificationService } from 'src/lib/services/notification.service';
import { PrismaRepository } from 'src/lib/repositories/prisma/prisma.repository';
import { IAuthService } from 'src/interfaces/iAuthService';
import { MixpanelRepository } from 'src/lib/repositories/metrics/mixpanel.repository';
@Injectable()
export class AuthService implements IAuthService {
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
        expiresIn: '1h',
        jwtid: uuidV4(),
      }),
      this.jwtService.signAsync(jwtPayload, {
        secret:
          this.configService.get<IJwtSecret>('jwtSecret').refreshTokenSecret,
        expiresIn: '5h',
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

  /**
   * Generates token and caches for 30 mins
   *
   * @param email
   * @returns string token for email verification
   */
  private async generateAndCacheEmailVerficationToken(
    email: string,
  ): Promise<string> {
    const token = crypto.randomBytes(16).toString('hex');

    const CACHE_KEY = `EmailVerification_${token}`;
    // cache token for 30mins
    await this.cacheManager.set(CACHE_KEY, email, { ttl: 60 * 30 });

    return token;
  }

  constructor(
    private prismaRepository: PrismaRepository,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private jwtService: JwtService,
    private logger: PinoLogger,
    private configService: ConfigService,
    private notificationService: NotificationService,
    private platformMetrics: MixpanelRepository,
  ) {
    this.logContext = (functionName: string): string => {
      return `auth-service.${functionName}`;
    };
  }

  public async signIn(body: AuthSigninDto): Promise<AuthUserSigninResponse> {
    const user = await this.prismaRepository.user
      .findFirstOrThrow({
        where: { email: body.email, blocked: false },
        select: {
          password: true,
          id: true,
          firstName: true,
          lastName: true,
          userName: true,
        },
      })
      .catch((error) => {
        this.logger.error(
          { method: this.logContext('signIn') },
          'User not found',
        );
        throw new NotFoundException(error);
      });

    const validPassword = await bcrypt.compare(body.password, user.password);

    if (!validPassword) throw new NotFoundException('invalid user');

    const tokens: AuthTokens =
      validPassword && (await this.generateTokens(user.id, body.email));

    this.platformMetrics.trackUserLogin(user.id, user.userName);

    const result: AuthUserSigninResponse = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: body.email,
      accessToken: tokens.accessToken,
      accessTokenExpiry: tokens.accessTokenExpiry,
      refreshToken: tokens.refreshToken,
    };

    return result;
  }

  public async signUp(body: AuthSignupDto): Promise<AuthUserSignupResponse> {
    this.logger.info(
      { method: this.logContext('signUp'), body },
      'Creating new user',
    );
    const hashPassword = await bcrypt.hash(body.password, 10);
    const containsWithdrawalAccount = !!body.withdrawalAccount;

    const wallets = await this.prismaRepository.walletType.findMany({
      select: { id: true },
    });
    const defaultCurrency = await this.prismaRepository.currency.findFirst({
      where: { code: 'NGN' },
      select: { id: true },
    });

    const user: AuthUserSignupResponse =
      await this.prismaRepository.user.create({
        select: {
          userName: true,
          email: true,
          id: true,
        },
        data: {
          firstName: body.firstName.trim(),
          lastName: body.lastName.trim(),
          email: body.email.trim(),
          password: hashPassword,
          phoneNumber: body.phoneNumber.trim(),
          userName: body.userName.trim(),
          userNotificationConfigurations: {
            create: {
              loginPushAlert: true,
              loginEmailAlert: true,
              transactionEmailAlert: true,
              transactionPushAlert: true,
            },
          },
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
          withdrawalAccounts: containsWithdrawalAccount
            ? {
                create: [
                  {
                    bankCode: body.withdrawalAccount?.bankCode.trim(),
                    bankName: body.withdrawalAccount?.bankName.trim(),
                    accountName: body.withdrawalAccount?.name.trim(),
                    accountNumber: body.withdrawalAccount?.number.trim(),
                    currencyId: body.withdrawalAccount?.currencyId,
                  },
                ],
              }
            : {},
        },
      });

    const emailVerificationToken =
      await this.generateAndCacheEmailVerficationToken(body.email);

    this.platformMetrics.trackUserSignup({ ...body, ...user });

    await this.notificationService.sendWelcomeNotification(
      body.email,
      body.firstName,
      emailVerificationToken,
    );

    return user;
  }

  public async refreshToken(body: DecodedJwt): Promise<AuthTokens> {
    const isTokenValid = await this.cacheManager.get(body.jti);

    if (!isTokenValid) throw new ForbiddenException('invalid token');

    await this.prismaRepository.user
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

    return tokens;
  }

  public async logOut(query: AuthLogoutQueryDto): Promise<void> {
    const decodedToken = (await this.jwtService.decode(
      query.refreshToken,
    )) as DecodedJwt;

    // Invalidate refresh token
    await this.cacheManager.del(decodedToken.jti);

    return null;
  }

  public async forgotPassword(
    body: AuthForgotPasswordDto,
  ): Promise<AuthForgotPasswordResponse> {
    const user = await this.prismaRepository.user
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

    await this.notificationService.sendPasswordResetTokenNotification(
      passwordResetUrl,
      body.email,
      user.firstName,
    );

    // cache token for 10mins
    await this.cacheManager.set(CACHE_KEY, body.email, { ttl: 60 * 10 });

    return { link: passwordResetUrl };
  }

  public async resetPassword(
    query: AuthResetTokenDto,
    body: AuthResetPasswordDto,
  ): Promise<void> {
    const CACHE_KEY = `PasswordReset_${query.token}`;
    const tokenEmail: string = await this.cacheManager.get(CACHE_KEY);

    if (!tokenEmail) throw new UnauthorizedException('invalid token');
    if (body.password !== body.confirmPassword)
      throw new BadRequestException('Password mismatch');

    const newPasswordHash = await bcrypt.hash(body.password, 10);

    const user = await this.prismaRepository.user.update({
      where: { email: tokenEmail },
      data: {
        password: newPasswordHash,
      },
      select: { firstName: true },
    });

    await this.notificationService.sendSuccessfulPasswordResetNotification(
      tokenEmail,
      user.firstName,
    );

    // Inavlidate token in redis
    await this.cacheManager.del(CACHE_KEY);

    return null;
  }

  public async sendEmailVerifcationLink(email: string): Promise<void> {
    const user = await this.prismaRepository.user.findFirst({
      where: { email },
    });

    if (!user) throw new BadRequestException('Invalid email');

    const emailVerificationToken =
      await this.generateAndCacheEmailVerficationToken(email);

    await this.notificationService.sendEmailVerificationTokenLinkNotification(
      email,
      user.firstName,
      emailVerificationToken,
    );

    return null;
  }

  public async validateEmailVerificationToken(token: string): Promise<string> {
    const CACHE_KEY = `EmailVerification_${token}`;
    // token email
    const tokenEmail: string = await this.cacheManager.get(CACHE_KEY);

    if (!tokenEmail) throw new UnauthorizedException('invalid token');

    const user = await this.prismaRepository.user.update({
      where: { email: tokenEmail },
      data: { isEmailVerified: true },
    });

    await this.notificationService.sendSuccessfulEmailVerificationNotification(
      tokenEmail,
      user.firstName,
    );

    // invalidate cache
    await this.cacheManager.del(CACHE_KEY);

    return 'Email verified';
  }

  public async verifySignupDetails(
    body: AuthVerifySignupDetailsDto,
  ): Promise<void> {
    const user = await this.prismaRepository.user.findFirst({
      where: {
        OR: [
          { email: body.email },
          { phoneNumber: body.phoneNumber },
          { userName: body.userName },
        ],
      },
    });

    if (user) {
      throw new BadRequestException(
        'email or username or phone number already exists',
      );
    }

    this.logger.info(
      { method: this.logContext('verifySignupDetails'), body },
      'User is legible for signup',
    );
  }

  public async blockUser(
    userId: string,
  ): Promise<AuthUserSignupResponse & { blocked: boolean }> {
    const user = await this.prismaRepository.user.update({
      where: { id: userId },
      data: { blocked: true },
    });

    // notify user
    await this.notificationService.sendUserAccountBlockedNotification(
      user.email,
      user.firstName,
    );

    return {
      id: user.id,
      blocked: user.blocked,
      email: user.email,
      userName: user.userName,
    };
  }
}
