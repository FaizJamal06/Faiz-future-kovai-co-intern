export interface ImputedDay {
  date: string;
  weekday: string;
  imputedHours: number;
  reported: number;
  filled: number;
  refSameWeekday: number | null;
}

export interface OctNovDay {
  date: string;
  weekday: string;
  total: number;
  reported: number;
  imputedHours: number;
  imputedDay: boolean;
  holiday: string | null;
  refSameWeekday: number | null;
}

export interface DailyTrendPoint {
  date: string;
  total: number;
  ma28: number | null;
  imputedDay: boolean;
  holiday: string | null;
}

export interface BacktestRow {
  model: string;
  n: number;
  maeExact: number;
  mae: number;
  rmse: number;
  mape: number;
  bias: number;
  vsLag7Pct: number;
}

export interface ForecastDay {
  date: string;
  weekday: string;
  shortLabel: string;
  forecast: number;
  lower80: number;
  upper80: number;
  lower95: number;
  upper95: number;
  ets: number;
  sarimax: number;
  lag7: number;
}

export interface HourlyPoint {
  time: string;
  date: string;
  weekday: string;
  hour: number;
  forecast: number;
  lower80: number;
  upper80: number;
  lower95: number;
  upper95: number;
  lag168: number;
}

export interface FigureInfo {
  filename: string;
  title: string;
  caption: string;
}

export interface DecisionItem {
  id: string;
  title: string;
  summary: string;
  details: string[];
}

export interface DecisionCategory {
  category: string;
  decisions: DecisionItem[];
}
