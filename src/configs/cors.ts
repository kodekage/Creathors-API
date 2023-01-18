import { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';

export const corsConfig: CorsOptions = {
  origin: [
    /^(http|https):\/\/dashboard\.creathor\.africa$/,
    /^(http|https):\/\/pay\.creathor\.africa$/,
    /^(http|https):\/\/(.{1,}\.)*flutterwave\.com$/,
    /^(http|https):\/\/shop\.creathor\.africa$/,
  ],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  maxAge: 3600,
  preflightContinue: false,
  optionsSuccessStatus: 204,
};
