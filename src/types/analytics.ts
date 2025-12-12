export type AnalyticsItem = {
  id?: string;
  value?: number;
  label?: string;
  name: string;
  uv: number;
  amt: number;
  pv: number;
  date?: string; // Optional, include if your analytics data is time-based
  // Add more fields as needed for your analytics use case
};
