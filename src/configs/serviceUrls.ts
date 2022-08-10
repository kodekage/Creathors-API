import { registerAs } from '@nestjs/config';
import { IServiceUrlsConfiguration } from 'src/interfaces/serviceUrls';

export const ServiceUrlsConfiguration = registerAs(
  'serviceUrlConfig',
  (): IServiceUrlsConfiguration => ({
    dashboardServiceUrl: process.env.DASHBOARD_SERVICE_URL,
  }),
);
