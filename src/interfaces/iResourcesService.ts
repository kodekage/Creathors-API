import { SupportedBanksResponse } from 'src/lib/responses/paymentProviders.response';
import { CurrencyResponse } from 'src/lib/responses/resources.response';

export interface iResourcesServices {
  /**
   * Get list of active currencies
   */
  getActiveCurrencies(): Promise<CurrencyResponse[]>;

  /**
   *  Get list of supported banks
   *
   * @param country
   */
  getSupportedBanks(country: string): Promise<SupportedBanksResponse[]>;
}
