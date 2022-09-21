import { UserAnalyticsResponse } from 'src/lib/responses/analytics.response';

export interface IAnalyticsService {
  userAnalytics(userId: string): Promise<UserAnalyticsResponse | null>;
}
