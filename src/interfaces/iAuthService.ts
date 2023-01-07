import {
  AuthForgotPasswordDto,
  AuthLogoutQueryDto,
  AuthResetPasswordDto,
  AuthResetTokenDto,
  AuthSigninDto,
  AuthSignupDto,
  AuthVerifySignupDetailsDto,
} from 'src/dtos/auth.dto';
import {
  AuthForgotPasswordResponse,
  AuthTokens,
  AuthUserSigninResponse,
  AuthUserSignupResponse,
} from 'src/dtos/responses/auth.response';
import { DecodedJwt } from 'src/types/auth';

/**
 * Driver port for the Authcontroller adapter
 */
export interface IAuthService {
  signIn(body: AuthSigninDto): Promise<AuthUserSigninResponse>;

  signUp(body: AuthSignupDto): Promise<AuthUserSignupResponse>;

  refreshToken(body: DecodedJwt): Promise<AuthTokens>;

  logOut(query: AuthLogoutQueryDto): Promise<void>;

  forgotPassword(
    body: AuthForgotPasswordDto,
  ): Promise<AuthForgotPasswordResponse>;

  resetPassword(
    query: AuthResetTokenDto,
    body: AuthResetPasswordDto,
  ): Promise<void>;

  verifySignupDetails(body: AuthVerifySignupDetailsDto): Promise<void>;
}
