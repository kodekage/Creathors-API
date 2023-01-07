import { SupportedBanksResponse } from 'src/dtos/responses/paymentProviders.response';
import { CurrencyResponse } from 'src/dtos/responses/resources.response';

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
