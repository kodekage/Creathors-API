import { UserAnalyticsResponse } from 'src/dtos/responses/analytics.response';

export interface IAnalyticsService {
  userAnalytics(userId: string): Promise<UserAnalyticsResponse | null>;
}
