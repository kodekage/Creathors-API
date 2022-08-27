import { registerAs } from '@nestjs/config';
import { IJwtSecret } from 'src/interfaces/iJwtSecrets';

export const JwtSecretConfiguration = registerAs(
  'jwtSecret',
  (): IJwtSecret => ({
    accessTokenSecret: process.env.ACCESS_JWT_SECRET,
    refreshTokenSecret: process.env.REFRESH_JWT_SECRET,
  }),
);
