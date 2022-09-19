export interface IAnalyticsService {
  userAnalytics(userId: string): Promise<any>;
}
