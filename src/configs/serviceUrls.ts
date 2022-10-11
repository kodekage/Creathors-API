import { registerAs } from '@nestjs/config';
import { IServiceUrlsConfiguration } from 'src/interfaces/iServiceUrlsConfiguration';

export const ServiceUrlsConfiguration = registerAs(
  'serviceUrlConfig',
  (): IServiceUrlsConfiguration => ({
    dashboardServiceUrl: process.env.DASHBOARD_SERVICE_URL,
    tipServiceUrl: process.env.TIP_SERVICE_URL,
    storeServiceUrl: process.env.STORE_SERVICE_URL,
  }),
);
