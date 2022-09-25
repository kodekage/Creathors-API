import { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';

export const corsConfig: CorsOptions = {
  origin: [
    /^(http|https):\/\/prod-api-creathor-africa\.herokuapp\.com$/,
    /^(http|https):\/\/api\.creathor\.africa$/,
  ],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  maxAge: 3600,
  preflightContinue: false,
  optionsSuccessStatus: 204,
};
