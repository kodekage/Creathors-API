export interface IAuthUserSignupResponse {
  userName: string;
  email: string;
}

export interface IAuthUserSigninResponse {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  accessToken: string;
  accessTokenExpiry: number;
  refreshToken: string;
}
