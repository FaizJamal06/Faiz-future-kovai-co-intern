import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { ArrowRight, BarChart3, TrendingUp } from 'lucide-react';
import type { ForecastDay } from '../types';

interface HeroSectionProps {
  recentDaily: { date: string; weekday: string; actual: number; imputedDay: boolean; holiday: string | null }[];
  forecastDaily: ForecastDay[];
}

export const HeroSection: React.FC<HeroSectionProps> = ({ recentDaily, forecastDaily }) => {
  const previewData = [
    ...recentDaily.slice(-14).map((d) => ({
      label: d.date.slice(5),
      actual: d.actual,
      forecast: null as number | null,
      tag: d.holiday ? d.holiday : d.imputedDay ? 'Imputed outage day' : 'Actual (cleaned)',
    })),
    ...forecastDaily.map((f) => ({
      label: f.date.slice(5),
      actual: null as number | null,
      forecast: f.forecast,
      tag: 'Forecast (ETS + SARIMAX)',
    })),
  ];

  const bridgeIdx = recentDaily.slice(-14).length - 1;
  if (bridgeIdx >= 0 && previewData[bridgeIdx]) {
    previewData[bridgeIdx].forecast = previewData[bridgeIdx].actual;
  }

  return (
    <section id="hero" className="hero">
      <div className="container">
        <div className="hero-grid">
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
              <span className="badge badge-yellow">by Faiz Jamal</span>
              <span className="badge badge-neutral">Campus Drive Submission · Seattle, WA</span>
            </div>

            <h1 className="hero-title">
              Decoding <span className="hero-title-highlight">Urban Mobility</span>
            </h1>
            <p className="hero-subtitle">
              Data-driven analysis and time-series forecasting of Seattle&apos;s Fremont Bridge traffic.
            </p>
            <p className="hero-lead">
              How can historical bicycle traffic data be cleaned, understood, and used to produce reliable
              short-term forecasts—especially when the series contains outages, strong seasonality,
              holidays, and counter measurement changes?
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <a href="#eda" className="btn btn-primary">
                <BarChart3 size={17} /> Explore the Data <ArrowRight size={16} />
              </a>
              <a href="#forecast" className="btn btn-secondary">
                <TrendingUp size={17} /> View Forecast
              </a>
            </div>

            <div className="hero-meta-grid">
              <div>
                <div className="hero-meta-label">Dataset</div>
                <div className="hero-meta-val">Fremont Bridge Traffic Counter</div>
              </div>
              <div>
                <div className="hero-meta-label">Data Period</div>
                <div className="hero-meta-val">Jan 2023 – Nov 2026</div>
              </div>
              <div>
                <div className="hero-meta-label">Forecast Horizon</div>
                <div className="hero-meta-val">Dec 1–7, 2026</div>
              </div>
              <div>
                <div className="hero-meta-label">Submission</div>
                <div className="hero-meta-val">Campus Drive · by Faiz Jamal</div>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: '22px 20px 16px', borderTop: '3px solid #FCA92B' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 10, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', fontWeight: 700 }}>
                  Forecast Preview
                </div>
                <div style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Post-Thanksgiving recovery curve
                </div>
              </div>
              <span className="badge badge-orange">Cutoff: Nov 30, 2026</span>
            </div>

            <div style={{ width: '100%', height: 225 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={previewData} margin={{ top: 10, right: 8, left: -4, bottom: 0 }}>
                  <defs>
                    <linearGradient id="heroActualGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B7FE9" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#3B7FE9" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="heroFcGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FCA92B" stopOpacity={0.38} />
                      <stop offset="95%" stopColor="#FCA92B" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="label"
                    tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
                    axisLine={{ stroke: 'var(--border)' }}
                    tickLine={false}
                    interval={4}
                  />
                  <YAxis
                    tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    domain={[0, 4000]}
                    ticks={[0, 1000, 2000, 3000, 4000]}
                    tickFormatter={(v: number) => v.toLocaleString()}
                  />
                  <ReferenceLine
                    x="11-30"
                    stroke="var(--text-primary)"
                    strokeDasharray="3 3"
                    strokeOpacity={0.45}
                    label={{ value: 'Forecast →', position: 'insideTopRight', fill: 'var(--text-primary)', fontSize: 10, fontWeight: 700 }}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const pt = payload[0].payload;
                      const val = pt.forecast !== null && pt.actual === null ? pt.forecast : pt.actual;
                      return (
                        <div className="custom-tooltip">
                          <div className="tooltip-title">2026-{pt.label}</div>
                          <div className="tooltip-row">
                            <span className="tooltip-label">{pt.tag}</span>
                            <span className="tooltip-val">{Number(val).toLocaleString()}</span>
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="actual"
                    stroke="#3B7FE9"
                    strokeWidth={2.2}
                    fill="url(#heroActualGrad)"
                    connectNulls={false}
                    isAnimationActive={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="forecast"
                    stroke="#FCA92B"
                    strokeWidth={3}
                    fill="url(#heroFcGrad)"
                    connectNulls={false}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 8, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span className="swatch-line" style={{ background: '#3B7FE9' }} /> Cleaned actuals (Thanksgiving Thu 765)
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-primary)', fontWeight: 700 }}>
                <span className="swatch-line" style={{ background: '#FCA92B' }} /> Dec 1–7 forecast
              </span>
            </div>
          </div>
        </div>

        <div className="hero-kpis">
          <div className="kpi-card">
            <div className="kpi-val num">34,320</div>
            <div className="kpi-label">Hourly observations</div>
            <div className="kpi-sub">Jan 1, 2023 – Nov 30, 2026</div>
          </div>
          <div className="kpi-card kpi-green">
            <div className="kpi-val num">99.6%</div>
            <div className="kpi-label">Data completeness</div>
            <div className="kpi-sub">150 imputed hours (0.44%)</div>
          </div>
          <div className="kpi-card kpi-yellow">
            <div className="kpi-val num">12,528</div>
            <div className="kpi-label">Forecast crossings</div>
            <div className="kpi-sub">Dec 1–7, 2026 · 1,790/day avg</div>
          </div>
          <div className="kpi-card kpi-purple">
            <div className="kpi-val num">20.0%</div>
            <div className="kpi-label">Hourly forecast WAPE</div>
            <div className="kpi-sub">MAE 25.4/h (−29% vs lag 168)</div>
          </div>
        </div>
      </div>
    </section>
  );
};
