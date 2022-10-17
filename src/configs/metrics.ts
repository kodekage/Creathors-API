import { registerAs } from '@nestjs/config';
import { MixPanelConfig } from 'src/types/metrics';

export const MixPanelConfiguration = registerAs(
  'mixPanelConfig',
  (): MixPanelConfig => ({
    token: process.env.MIXPANEL_TOKEN,
  }),
);
