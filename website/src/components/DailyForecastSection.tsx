import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { AlertTriangle, Calendar, Image as ImageIcon, ShieldAlert, TrendingUp } from 'lucide-react';
import type { FigureInfo, ForecastDay } from '../types';
import { Reveal } from './Reveal';

interface DailyForecastSectionProps {
  recentDaily: { date: string; weekday: string; actual: number; imputedDay: boolean; holiday: string | null }[];
  forecastDaily: ForecastDay[];
  coverageTable: { bandSource: string; testedOn: string; cov80: number; cov95: number; used: boolean }[];
  onOpenFigure: (fig: FigureInfo) => void;
}

interface CombinedPoint {
  date: string;
  label: string;
  weekday: string;
  isForecast: boolean;
  actual: number | null;
  imputedDay: boolean;
  holiday: string | null;
  forecast: number | null;
  lag7: number | null;
  ets: number | null;
  sarimax: number | null;
  band80: [number, number] | null;
  band95: [number, number] | null;
  lower80?: number;
  upper80?: number;
  lower95?: number;
  upper95?: number;
}

export const DailyForecastSection: React.FC<DailyForecastSectionProps> = ({
  recentDaily,
  forecastDaily,
  coverageTable,
  onOpenFigure,
}) => {
  const [showContext, setShowContext] = useState(true);
  const [showLag7, setShowLag7] = useState(true);
  const [show80, setShow80] = useState(true);
  const [show95, setShow95] = useState(true);
  const [showComponents, setShowComponents] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>('2026-12-03');

  const weeklyTotal = forecastDaily.reduce((sum, r) => sum + r.forecast, 0);
  const weeklyLower80 = forecastDaily.reduce((sum, r) => sum + r.lower80, 0);
  const weeklyUpper80 = forecastDaily.reduce((sum, r) => sum + r.upper80, 0);
  const dailyAvg = Math.round(weeklyTotal / forecastDaily.length);
  const lag7Total = forecastDaily.reduce((sum, r) => sum + r.lag7, 0);
  const selectedDay = forecastDaily.find((r) => r.date === selectedDate) ?? forecastDaily[2];

  const chartData: CombinedPoint[] = [
    ...(showContext
      ? recentDaily.map((d) => ({
          date: d.date,
          label: d.date.slice(5),
          weekday: d.weekday,
          isForecast: false,
          actual: d.actual,
          imputedDay: d.imputedDay,
          holiday: d.holiday,
          forecast: null,
          lag7: null,
          ets: null,
          sarimax: null,
          band80: null,
          band95: null,
        }))
      : []),
    ...forecastDaily.map((f) => ({
      date: f.date,
      label: f.shortLabel,
      weekday: f.weekday,
      isForecast: true,
      actual: null,
      imputedDay: false,
      holiday: null,
      forecast: f.forecast,
      lag7: f.lag7,
      ets: f.ets,
      sarimax: f.sarimax,
      band80: [f.lower80, f.upper80] as [number, number],
      band95: [f.lower95, f.upper95] as [number, number],
      lower80: f.lower80,
      upper80: f.upper80,
      lower95: f.lower95,
      upper95: f.upper95,
    })),
  ];

  return (
    <section id="forecast" className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 12 }}>
              <span className="section-kicker" style={{ marginBottom: 0 }}>Official Daily Forecast</span>
              <span className="badge badge-neutral">Static Forecast · Data cutoff: Nov 30, 2026</span>
            </div>
            <h2 className="section-title">
              December 1–7, 2026: 12,528 crossings forecast (1,790/day)
            </h2>
            <p className="section-subtitle">
              Produced by the ETS + SARIMAX ensemble using cleaned daily Total counts through
              November 30, 2026. These are original model forecasts—not subsequently observed actual
              traffic.
            </p>
          </div>

          {/* Headline Comparison KPIs */}
          <div className="grid-4" style={{ marginBottom: 24 }}>
            <div className="kpi-card kpi-yellow">
              <div className="kpi-val num">
                {weeklyTotal.toLocaleString()}
              </div>
              <div className="kpi-label">Official weekly forecast</div>
              <div className="kpi-sub">ETS + SARIMAX ensemble</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-val num">{dailyAvg.toLocaleString()}</div>
              <div className="kpi-label">Daily average crossings</div>
              <div className="kpi-sub">Tue Dec 1 – Mon Dec 7</div>
            </div>
            <div className="kpi-card kpi-orange">
              <div className="kpi-val num">
                {lag7Total.toLocaleString()}
              </div>
              <div className="kpi-label">Lag-7 baseline weekly sum</div>
              <div className="kpi-sub">−1,756 (−14.0%) vs ensemble</div>
            </div>
            <div className="kpi-card kpi-purple">
              <div className="kpi-val num">±25%</div>
              <div className="kpi-label">Typical 80% daily interval</div>
              <div className="kpi-sub">95% band: ×0.53 to ×1.47</div>
            </div>
          </div>

          {/* Main Interactive Forecast Chart */}
          <div className="chart-card" style={{ marginBottom: 22 }}>
            <div className="chart-header">
              <div>
                <h3 className="chart-claim">
                  Normal post-Thanksgiving weekday traffic rebounds — lag 7 wrongly predicts 765 on Dec 3
                </h3>
                <p className="chart-context">
                  Toggle context, baseline, prediction bands, or individual ETS &amp; SARIMAX components.
                  Click any forecast row below to inspect its exact interval breakdown.
                </p>
              </div>
              <button
                className="btn-ghost-sm"
                onClick={() =>
                  onOpenFigure({
                    filename: '09_forecast_dec_2026.png',
                    title: 'Official Daily Forecast — Dec 1–7, 2026',
                    caption: 'Original report figure showing Nov 10–30 actuals, outage imputation flags, 80%/95% intervals, and lag-7 baseline.',
                  })
                }
              >
                <ImageIcon size={14} /> Original chart
              </button>
            </div>

            {/* Interactive Series Toggles */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
              <button className={`chip-toggle ${showContext ? 'active-blue' : ''}`} onClick={() => setShowContext((v) => !v)}>
                <span className="swatch-line" style={{ background: 'var(--accent-blue)' }} /> Nov 10–30 actuals
              </button>
              <button className={`chip-toggle ${showLag7 ? 'active-orange' : ''}`} onClick={() => setShowLag7((v) => !v)}>
                <span className="swatch-line" style={{ background: 'var(--accent-orange)' }} /> Lag-7 baseline
              </button>
              <button className={`chip-toggle ${show80 ? 'active' : ''}`} onClick={() => setShow80((v) => !v)}>
                <span className="swatch" style={{ background: '#FCA92B', opacity: 0.75 }} /> 80% interval
              </button>
              <button className={`chip-toggle ${show95 ? 'active' : ''}`} onClick={() => setShow95((v) => !v)}>
                <span className="swatch" style={{ background: '#FCA92B', opacity: 0.4 }} /> 95% interval
              </button>
              <button className={`chip-toggle ${showComponents ? 'active-purple' : ''}`} onClick={() => setShowComponents((v) => !v)}>
                <span className="swatch-line" style={{ background: '#7600CD' }} /> ETS &amp; SARIMAX split
              </button>
            </div>

            <div style={{ width: '100%', height: 370 }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 14, right: 16, left: -2, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
                    axisLine={{ stroke: 'var(--border)' }}
                    tickLine={false}
                    minTickGap={18}
                  />
                  <YAxis
                    tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    domain={[0, showContext ? 4300 : 3500]}
                  />
                  {showContext && (
                    <ReferenceLine
                      x="Dec 1"
                      stroke="var(--text-primary)"
                      strokeDasharray="3 3"
                      strokeOpacity={0.5}
                      label={{ value: 'Forecast start', position: 'insideTopLeft', fill: 'var(--text-primary)', fontSize: 10, fontWeight: 700 }}
                    />
                  )}
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const d = payload[0].payload as CombinedPoint;
                      return (
                        <div className="custom-tooltip">
                          <div className="tooltip-title">
                            {d.date} ({d.weekday})
                          </div>
                          {!d.isForecast && d.actual !== null && (
                            <>
                              <div className="tooltip-row">
                                <span className="tooltip-label"><span className="swatch" style={{ background: 'var(--accent-blue)' }} /> Actual (cleaned)</span>
                                <span className="tooltip-val">{d.actual.toLocaleString()}</span>
                              </div>
                              {d.imputedDay && <div style={{ fontSize: '0.75rem', color: 'var(--accent-orange)', marginTop: 4 }}>Imputed outage day</div>}
                              {d.holiday && <div style={{ fontSize: '0.75rem', color: '#7600CD', fontWeight: 600, marginTop: 4 }}>Holiday: {d.holiday}</div>}
                            </>
                          )}
                          {d.isForecast && d.forecast !== null && (
                            <>
                              <div className="tooltip-row">
                                <span className="tooltip-label"><span className="swatch" style={{ background: '#FCA92B' }} /> Forecast (ensemble)</span>
                                <span className="tooltip-val">{d.forecast.toLocaleString()}</span>
                              </div>
                              {showComponents && d.ets !== null && d.sarimax !== null && (
                                <>
                                  <div className="tooltip-row">
                                    <span>ETS / SARIMAX</span>
                                    <span className="tooltip-val">{d.ets.toLocaleString()} / {d.sarimax.toLocaleString()}</span>
                                  </div>
                                </>
                              )}
                              {show80 && d.lower80 !== undefined && d.upper80 !== undefined && (
                                <div className="tooltip-row">
                                  <span>80% interval</span>
                                  <span className="tooltip-val">{d.lower80.toLocaleString()}–{d.upper80.toLocaleString()}</span>
                                </div>
                              )}
                              {show95 && d.lower95 !== undefined && d.upper95 !== undefined && (
                                <div className="tooltip-row">
                                  <span>95% interval</span>
                                  <span className="tooltip-val">{d.lower95.toLocaleString()}–{d.upper95.toLocaleString()}</span>
                                </div>
                              )}
                              {showLag7 && d.lag7 !== null && (
                                <div className="tooltip-row">
                                  <span className="tooltip-label"><span className="swatch" style={{ background: 'var(--accent-orange)' }} /> Lag-7 baseline</span>
                                  <span className="tooltip-val">{d.lag7.toLocaleString()}</span>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      );
                    }}
                  />

                  {show95 && (
                    <Area
                      type="monotone"
                      dataKey="band95"
                      fill="var(--chart-band-95)"
                      stroke="none"
                      isAnimationActive={false}
                      connectNulls={false}
                    />
                  )}
                  {show80 && (
                    <Area
                      type="monotone"
                      dataKey="band80"
                      fill="var(--chart-band-80)"
                      stroke="none"
                      isAnimationActive={false}
                      connectNulls={false}
                    />
                  )}
                  {showContext && (
                    <Line
                      type="monotone"
                      dataKey="actual"
                      stroke="var(--accent-blue)"
                      strokeWidth={2.2}
                      dot={(props) => {
                        const { cx, cy, payload } = props;
                        if (cx === undefined || cy === undefined || payload.actual === null) return <g key={payload.date} />;
                        if (payload.imputedDay) {
                          return <circle key={payload.date} cx={cx} cy={cy} r={3.5} fill="var(--accent-orange)" stroke="var(--surface)" strokeWidth={1.2} />;
                        }
                        if (payload.holiday) {
                          return <circle key={payload.date} cx={cx} cy={cy} r={3.5} fill="#7600CD" stroke="var(--surface)" strokeWidth={1.2} />;
                        }
                        return <g key={payload.date} />;
                      }}
                      connectNulls={false}
                      isAnimationActive={false}
                    />
                  )}
                  {showComponents && (
                    <>
                      <Line type="monotone" dataKey="ets" stroke="#3B7FE9" strokeWidth={1.8} strokeDasharray="3 3" dot={false} connectNulls={false} isAnimationActive={false} />
                      <Line type="monotone" dataKey="sarimax" stroke="#7600CD" strokeWidth={1.8} strokeDasharray="3 3" dot={false} connectNulls={false} isAnimationActive={false} />
                    </>
                  )}
                  {showLag7 && (
                    <Line
                      type="monotone"
                      dataKey="lag7"
                      stroke="#ED7B2F"
                      strokeWidth={2}
                      strokeDasharray="5 4"
                      dot={{ r: 3, fill: '#ED7B2F' }}
                      connectNulls={false}
                      isAnimationActive={false}
                    />
                  )}
                  <Line
                    type="monotone"
                    dataKey="forecast"
                    stroke="#FCA92B"
                    strokeWidth={3.2}
                    dot={{ r: 4.5, fill: '#FCA92B', stroke: '#000000', strokeWidth: 1.5 }}
                    activeDot={{ r: 6.5 }}
                    connectNulls={false}
                    isAnimationActive={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Thanksgiving Distortion Callout */}
          <div className="callout callout-orange" style={{ marginBottom: 22 }}>
            <AlertTriangle size={20} className="callout-icon" style={{ color: 'var(--accent-orange)' }} />
            <div>
              <strong>Why the lag-7 baseline fails this week:</strong> &ldquo;The lag-7 baseline is
              distorted by Thanksgiving week. For example, <strong>December 3</strong> has a baseline
              forecast of only <strong>765 crossings</strong> because it copies Thanksgiving Thursday,
              and <strong>December 4</strong> copies Black Friday (1,047).&rdquo;
            </div>
          </div>

          {/* Selected Day Breakdown + Complete Forecast Table */}
          <div className="grid-2" style={{ gap: 22, alignItems: 'start', marginBottom: 24 }}>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th className="r">Forecast</th>
                    <th className="r">80% Interval</th>
                    <th className="r">95% Interval</th>
                    <th className="r">Lag-7</th>
                  </tr>
                </thead>
                <tbody>
                  {forecastDaily.map((r) => {
                    const isSel = r.date === selectedDate;
                    return (
                      <tr
                        key={r.date}
                        className={`row-clickable ${isSel ? 'row-highlight' : ''}`}
                        onClick={() => setSelectedDate(r.date)}
                      >
                        <td>
                          <strong>{r.shortLabel}</strong>{' '}
                          <span style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>{r.weekday.slice(0, 3)}</span>
                        </td>
                        <td className="r mono" style={{ fontWeight: 700 }}>{r.forecast.toLocaleString()}</td>
                        <td className="r mono" style={{ fontSize: '0.8rem' }}>
                          {r.lower80.toLocaleString()} – {r.upper80.toLocaleString()}
                        </td>
                        <td className="r mono" style={{ fontSize: '0.8rem' }}>
                          {r.lower95.toLocaleString()} – {r.upper95.toLocaleString()}
                        </td>
                        <td className="r mono" style={{ color: r.date === '2026-12-03' || r.date === '2026-12-04' ? 'var(--accent-orange)' : 'var(--text-muted)', fontWeight: r.date === '2026-12-03' ? 700 : 400 }}>
                          {r.lag7.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                  <tr style={{ background: 'var(--bg-subtle)', fontWeight: 700 }}>
                    <td>Week Total</td>
                    <td className="r mono" style={{ color: 'var(--text-primary)' }}>{weeklyTotal.toLocaleString()}</td>
                    <td className="r mono" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {weeklyLower80.toLocaleString()} – {weeklyUpper80.toLocaleString()} (sum)
                    </td>
                    <td className="r" style={{ color: 'var(--text-muted)', fontSize: '0.76rem', fontWeight: 500 }}>
                      Click row ↑
                    </td>
                    <td className="r mono" style={{ color: '#ED7B2F' }}>{lag7Total.toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="card" style={{ borderTop: '3px solid #FCA92B' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span className="badge badge-yellow">
                  <Calendar size={12} /> Day Inspector
                </span>
                <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>{selectedDay.date}</span>
              </div>
              <h3 style={{ margin: '0 0 14px', fontSize: '1.25rem', color: 'var(--text-primary)' }}>
                {selectedDay.weekday}, {selectedDay.shortLabel}, 2026
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                <div className="card-subtle" style={{ borderLeft: '4px solid #FCA92B' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Official Ensemble</div>
                  <div className="kpi-val num" style={{ fontSize: '1.65rem' }}>
                    {selectedDay.forecast.toLocaleString()}
                  </div>
                </div>
                <div className="card-subtle" style={{ borderLeft: '4px solid #ED7B2F' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Lag-7 Baseline</div>
                  <div className="kpi-val num" style={{ fontSize: '1.65rem' }}>
                    {selectedDay.lag7.toLocaleString()}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.88rem' }}>
                <div className="tooltip-row">
                  <span>ETS component</span>
                  <span className="tooltip-val mono">{selectedDay.ets.toLocaleString()}</span>
                </div>
                <div className="tooltip-row">
                  <span>SARIMAX component</span>
                  <span className="tooltip-val mono">{selectedDay.sarimax.toLocaleString()}</span>
                </div>
                <div className="tooltip-row">
                  <span>Ensemble − Lag-7 difference</span>
                  <span className="tooltip-val mono" style={{ color: selectedDay.forecast - selectedDay.lag7 >= 0 ? '#36C174' : '#ED7B2F' }}>
                    {selectedDay.forecast - selectedDay.lag7 >= 0 ? '+' : ''}{(selectedDay.forecast - selectedDay.lag7).toLocaleString()} crossings
                  </span>
                </div>
                <div className="tooltip-row" style={{ paddingTop: 8, borderTop: '1px solid var(--border)' }}>
                  <span>80% prediction interval</span>
                  <span className="tooltip-val mono">{selectedDay.lower80.toLocaleString()} – {selectedDay.upper80.toLocaleString()}</span>
                </div>
                <div className="tooltip-row">
                  <span>95% prediction interval</span>
                  <span className="tooltip-val mono">{selectedDay.lower95.toLocaleString()} – {selectedDay.upper95.toLocaleString()}</span>
                </div>
              </div>

              {selectedDay.date === '2026-12-03' && (
                <div style={{ marginTop: 12, fontSize: '0.8rem', color: 'var(--text-primary)', background: 'var(--accent-orange-tint)', borderLeft: '3px solid #ED7B2F', padding: '8px 12px', borderRadius: 6 }}>
                  Lag-7 copies Thanksgiving Thursday (Nov 26 = 765), under-forecasting by 1,303 bikes.
                </div>
              )}
              {selectedDay.date === '2026-12-04' && (
                <div style={{ marginTop: 12, fontSize: '0.8rem', color: 'var(--text-primary)', background: 'var(--accent-orange-tint)', borderLeft: '3px solid #ED7B2F', padding: '8px 12px', borderRadius: 6 }}>
                  Lag-7 copies Black Friday (Nov 27 = 1,047), under-forecasting by 651 bikes.
                </div>
              )}
            </div>
          </div>

          {/* How to Use This Forecast + Why Not Naive YoY Scaling */}
          <div className="grid-3" style={{ marginBottom: 16 }}>
            <div className="card-subtle" style={{ borderTop: '3px solid #36C174' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-muted)', marginBottom: 4 }}>
                How to use · Closures
              </div>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                <strong>Sun 6 Dec</strong> (1,200; 80% upper 1,504) and <strong>Sat 5 Dec</strong>{' '}
                (1,389; upper 1,741) are the quietest days for maintenance.
              </p>
            </div>
            <div className="card-subtle" style={{ borderTop: '3px solid #ED7B2F' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-muted)', marginBottom: 4 }}>
                How to use · Thu 3 Dec
              </div>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                <strong>Thu 3 Dec is a normal weekday</strong> (~2,070), not the 765 that lag 7
                copies from Thanksgiving: plan it like Tue/Wed.
              </p>
            </div>
            <div className="card-subtle" style={{ borderTop: '3px solid #FCA92B' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-muted)', marginBottom: 4 }}>
                How to use · Capacity
              </div>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Plan for the <strong>upper 80% bound</strong> (up to ~2,700/day Tue–Wed), not the
                point forecast. Shape mirrors hybrid work (Tue–Thu ~2,120; Mon −11%, Fri −20%).
              </p>
            </div>
          </div>

          <div className="callout callout-blue" style={{ marginBottom: 24 }}>
            <div>
              <strong>Is the forecast too low?</strong> Possibly. The same weekdays last year (Tue 2
              – Mon 8 Dec 2025) had <strong>12,695 crossings</strong>, so our{' '}
              <strong>12,528</strong> is roughly flat (<strong>−1%</strong>). Recent growth is{' '}
              <strong>+12%</strong> (19–22 Nov vs the same weekdays in 2025) to{' '}
              <strong>+22%</strong> (Jan–Nov), which would imply{' '}
              <strong>14,200–15,500</strong>. Likely causes: ETS has no holiday input, so
              Thanksgiving week and a weak <strong>Mon 30 Nov (1,777, 36% below a normal Monday)</strong>{' '}
              pulled its level down (ETS 1,689/day vs SARIMAX 1,890); and part of measured growth may
              be the 2025 counter change, not riders. That growth scenario sits inside the summed
              upper 80% bound (<strong>15,699</strong>).{' '}
              <em>
                Note: summing daily bounds is not a true weekly interval — it assumes all seven days
                miss in the same direction.
              </em>
            </div>
          </div>

          {/* Honest Uncertainty Calibration */}
          <div className="card">
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 14 }}>
              <ShieldAlert size={20} style={{ color: '#ED7B2F', flexShrink: 0, marginTop: 2 }} />
              <div>
                <h3 style={{ margin: '0 0 4px', fontSize: '1.05rem', color: 'var(--text-primary)' }}>
                  Honest Uncertainty: December Intervals Are Wide — and Slightly Under-Cover
                </h3>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  Empirical log-scale error quantiles from the three{' '}
                  <strong>weeks after Thanksgiving 2023–25</strong> (&ldquo;December bands&rdquo;: 18
                  December days + 3 late-November days in 2023 = <strong>21 days</strong>): 80% ≈{' '}
                  <strong>forecast × 0.75 to × 1.25</strong>, 95% ≈{' '}
                  <strong>forecast × 0.53 to × 1.47</strong>. Because 21 days is a thin sample, true
                  uncertainty is likely even wider.
                </p>
              </div>
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Interval Calibration Source</th>
                    <th>Tested On (Leave-One-Window-Out)</th>
                    <th className="r">80% Target → Actual</th>
                    <th className="r">95% Target → Actual</th>
                  </tr>
                </thead>
                <tbody>
                  {coverageTable.map((c) => (
                    <tr key={`${c.bandSource}-${c.testedOn}`} className={c.used ? 'row-highlight' : ''}>
                      <td>
                        {c.bandSource}{' '}
                        {c.used && <span className="badge badge-yellow" style={{ marginLeft: 6 }}>Used</span>}
                      </td>
                      <td>{c.testedOn}</td>
                      <td className="r mono">{c.cov80}%</td>
                      <td className="r mono">{c.cov95}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
