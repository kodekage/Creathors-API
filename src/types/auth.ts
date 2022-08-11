export type JwtPayload = {
  email: string;
  sub: string;
};

export type DecodedJwt = {
  sub: string;
  email: string;
  iat: number;
  exp: number;
  jti: string;
};
