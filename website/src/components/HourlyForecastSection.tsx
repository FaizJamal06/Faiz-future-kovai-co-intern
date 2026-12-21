import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  Bar,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceDot,
  Legend,
} from 'recharts';
import { Clock, AlertCircle, Image as ImageIcon } from 'lucide-react';
import type { FigureInfo, HourlyPoint } from '../types';
import { Reveal } from './Reveal';

interface HourlyForecastSectionProps {
  hourlyForecast: {
    summary: {
      horizonHours: number;
      totalForecast: number;
      officialDailyTotal: number;
      diffVsDailyPct: number;
      peakTime: string;
      peakLabel: string;
      peakValue: number;
    };
    models: {
      model: string;
      mae: number;
      wape: number;
      vsLag168: number;
      tgMae: number;
      dailySumMae: number;
    }[];
    dailyEnsembleMae: number;
    series: HourlyPoint[];
    dailySumComparison: {
      date: string;
      shortLabel: string;
      weekday: string;
      dailyEnsemble: number;
      hourlySum: number;
      diffBikes: number;
      diffPct: number;
    }[];
  };
  onOpenFigure: (fig: FigureInfo) => void;
}

const DAYS = [
  { value: 'all', label: 'All 7 Days (168h)' },
  { value: '2026-12-01', label: 'Tue Dec 1' },
  { value: '2026-12-02', label: 'Wed Dec 2 ★' },
  { value: '2026-12-03', label: 'Thu Dec 3' },
  { value: '2026-12-04', label: 'Fri Dec 4' },
  { value: '2026-12-05', label: 'Sat Dec 5' },
  { value: '2026-12-06', label: 'Sun Dec 6' },
  { value: '2026-12-07', label: 'Mon Dec 7' },
];

export const HourlyForecastSection: React.FC<HourlyForecastSectionProps> = ({
  hourlyForecast,
  onOpenFigure,
}) => {
  const [selectedDay, setSelectedDay] = useState<string>('all');
  const [showLag168, setShowLag168] = useState(false);
  const [showBand80, setShowBand80] = useState(true);

  const filteredSeries = useMemo(() => {
    const base =
      selectedDay === 'all'
        ? hourlyForecast.series
        : hourlyForecast.series.filter((p) => p.date === selectedDay);
    return base.map((p) => ({
      ...p,
      axisLabel:
        selectedDay === 'all'
          ? `${p.date.slice(8)} ${String(p.hour).padStart(2, '0')}h`
          : `${p.hour % 12 || 12}${p.hour < 12 ? 'a' : 'p'}`,
      band80: [p.lower80, p.upper80] as [number, number],
    }));
  }, [hourlyForecast.series, selectedDay]);

  const peakInView = filteredSeries.find((p) => p.time === hourlyForecast.summary.peakTime);

  return (
    <section id="hourly" className="section section-alt">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 12 }}>
              <span className="section-kicker" style={{ marginBottom: 0 }}>Optional Stretch Task</span>
              <span className="badge badge-purple">Shape &amp; Timing Forecast · Not Official Weekly Total</span>
            </div>
            <h2 className="section-title">
              168-hour forecast cuts hourly error by 29% — peak of 373 bikes at 8 AM Wed Dec 2
            </h2>
            <p className="section-subtitle">
              A direct Gradient Boosting model captures simultaneous 24-hour commute peaks and
              168-hour weekly cycles without recursive compounding.
            </p>
          </div>

          <div className="grid-4" style={{ marginBottom: 24 }}>
            <div className="kpi-card">
              <div className="kpi-val num">168 h</div>
              <div className="kpi-label">Forecast horizon</div>
              <div className="kpi-sub">Dec 1 00:00 – Dec 7 23:00</div>
            </div>
            <div className="kpi-card kpi-green">
              <div className="kpi-val num">25.4/h</div>
              <div className="kpi-label">Hourly MAE</div>
              <div className="kpi-sub">−29% vs lag 168 (35.8/h)</div>
            </div>
            <div className="kpi-card kpi-purple">
              <div className="kpi-val num">20.0%</div>
              <div className="kpi-label">Hourly WAPE</div>
              <div className="kpi-sub">Preferred over MAPE</div>
            </div>
            <div className="kpi-card kpi-yellow">
              <div className="kpi-val num">373</div>
              <div className="kpi-label">Peak hour forecast</div>
              <div className="kpi-sub">{hourlyForecast.summary.peakLabel}</div>
            </div>
          </div>

          {/* Interactive 168-Hour Chart */}
          <div className="chart-card" style={{ marginBottom: 22 }}>
            <div className="chart-header">
              <div>
                <h3 className="chart-claim">
                  {selectedDay === 'all'
                    ? 'Commute double-peaks return Tue–Thu & Mon; Sat–Sun flatten into afternoon humps'
                    : `Hourly shape for ${DAYS.find((d) => d.value === selectedDay)?.label} — Dec 2026`}
                </h3>
                <p className="chart-context">
                  Filter by day to inspect exact morning/evening rush timing. Toggle lag 168 to see
                  how Thanksgiving Thursday flattens the baseline on Dec 3.
                </p>
              </div>
              <button
                className="btn-ghost-sm"
                onClick={() =>
                  onOpenFigure({
                    filename: '11_hourly_forecast_dec_2026.png',
                    title: 'Hourly 168-Hour Forecast — Dec 1–7, 2026',
                    caption: 'Original stretch figure showing late-Nov actuals (incl. outage imputations) and the 168-hour Gradient Boosting forecast.',
                  })
                }
              >
                <ImageIcon size={14} /> Original chart
              </button>
            </div>

            {/* Day selector pills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
              {DAYS.map((d) => (
                <button
                  key={d.value}
                  className={`seg-btn ${selectedDay === d.value ? 'active' : ''}`}
                  style={{
                    border: selectedDay === d.value ? '1px solid #FCA92B' : '1px solid var(--border-strong)',
                    background: selectedDay === d.value ? '#FCA92B' : 'var(--surface)',
                    color: selectedDay === d.value ? '#000000' : 'var(--text-secondary)',
                  }}
                  onClick={() => setSelectedDay(d.value)}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              <button className={`chip-toggle ${showBand80 ? 'active' : ''}`} onClick={() => setShowBand80((v) => !v)}>
                <span className="swatch" style={{ background: '#FCA92B', opacity: 0.7 }} /> 80% hourly interval
              </button>
              <button className={`chip-toggle ${showLag168 ? 'active-orange' : ''}`} onClick={() => setShowLag168((v) => !v)}>
                <span className="swatch-line" style={{ background: '#ED7B2F' }} /> Lag 168 baseline
              </button>
            </div>

            <div style={{ width: '100%', height: 340 }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={filteredSeries} margin={{ top: 14, right: 16, left: -6, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                  <XAxis
                    dataKey="axisLabel"
                    tick={{ fill: 'var(--chart-axis)', fontSize: 10 }}
                    axisLine={{ stroke: 'var(--border)' }}
                    tickLine={false}
                    interval={selectedDay === 'all' ? 11 : 1}
                  />
                  <YAxis
                    tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    domain={[0, 520]}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const p = payload[0].payload as HourlyPoint;
                      return (
                        <div className="custom-tooltip">
                          <div className="tooltip-title">
                            {p.weekday}, {p.time}
                          </div>
                          <div className="tooltip-row">
                            <span className="tooltip-label"><span className="swatch" style={{ background: '#FCA92B' }} /> Forecast</span>
                            <span className="tooltip-val">{p.forecast.toFixed(1)} bikes/h</span>
                          </div>
                          <div className="tooltip-row">
                            <span>80% interval</span>
                            <span className="tooltip-val">{p.lower80.toFixed(0)}–{p.upper80.toFixed(0)}</span>
                          </div>
                          <div className="tooltip-row">
                            <span>95% interval</span>
                            <span className="tooltip-val">{p.lower95.toFixed(0)}–{p.upper95.toFixed(0)}</span>
                          </div>
                          <div className="tooltip-row">
                            <span className="tooltip-label"><span className="swatch" style={{ background: '#ED7B2F' }} /> Lag 168</span>
                            <span className="tooltip-val">{p.lag168.toFixed(0)} bikes/h</span>
                          </div>
                        </div>
                      );
                    }}
                  />
                  {showBand80 && (
                    <Area type="monotone" dataKey="band80" fill="var(--chart-band-80)" stroke="none" isAnimationActive={false} />
                  )}
                  {showLag168 && (
                    <Line type="monotone" dataKey="lag168" stroke="#ED7B2F" strokeWidth={1.7} strokeDasharray="4 3" dot={false} isAnimationActive={false} />
                  )}
                  <Line type="monotone" dataKey="forecast" stroke="#7600CD" strokeWidth={2.4} dot={false} isAnimationActive={false} />
                  {peakInView && (
                    <ReferenceDot
                      x={peakInView.axisLabel}
                      y={peakInView.forecast}
                      r={5.5}
                      fill="#FCA92B"
                      stroke="#000000"
                      strokeWidth={1.8}
                      label={{ value: 'Peak 373', position: 'top', fill: 'var(--text-primary)', fontSize: 10, fontWeight: 700 }}
                    />
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Model Comparison + Official Forecast Reconciliation */}
          <div className="grid-2" style={{ gap: 22, marginBottom: 22 }}>
            <div className="card">
              <h3 style={{ margin: '0 0 12px', fontSize: '1.05rem', color: 'var(--text-primary)' }}>
                Hourly Model Comparison (8 Windows · 1,209 of 1,344 hours scored)
              </h3>
              <div className="table-wrap" style={{ marginBottom: 14 }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Model</th>
                      <th className="r">MAE/h</th>
                      <th className="r">WAPE</th>
                      <th className="r">TG Week</th>
                    </tr>
                  </thead>
                  <tbody>
                    {hourlyForecast.models.map((m, idx) => (
                      <tr key={m.model} className={idx === 2 ? 'row-highlight' : ''}>
                        <td>{m.model}</td>
                        <td className="r mono">{m.mae.toFixed(1)}</td>
                        <td className="r mono">{m.wape.toFixed(1)}%</td>
                        <td className="r mono">{m.tgMae.toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                <strong style={{ color: 'var(--text-primary)' }}>What changed vs daily:</strong>{' '}
                Hour-of-week features capture 24h + 168h seasonality at once, replacing slow/unstable
                168-step ETS/SARIMA. Outage and spring-forward hours are excluded from training
                targets and scores, and <strong>lags skip holidays and Thanksgiving week</strong>.
                WAPE is <strong>20.0%</strong> hourly vs <strong>14.5%</strong> daily ensemble;
                hourly intervals (by hour of day) cover <strong>76% / 90%</strong> vs 80% / 95%
                targets. WAPE replaces MAPE because <strong>352 zero-count hours</strong> make MAPE
                undefined, and a 6-bike miss at 3 AM (34%) dwarfs a 58-bike miss at 5 PM (24%).
              </p>
            </div>

            <div className="card">
              <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', color: 'var(--text-primary)' }}>
                Hourly Sums (13,376) vs Official Daily Ensemble (12,528)
              </h3>
              <p style={{ margin: '0 0 12px', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Summed hourly forecasts sit <strong>+6.8%</strong> higher overall (+16% to +26% Tue–Thu,
                −7% to −15% Sat–Mon).
              </p>
              <div style={{ width: '100%', height: 220 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={hourlyForecast.dailySumComparison} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                    <XAxis dataKey="shortLabel" tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} axisLine={{ stroke: 'var(--border)' }} tickLine={false} />
                    <YAxis tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 3000]} />
                    <Tooltip
                      cursor={{ fill: 'var(--surface-hover)', opacity: 0.45 }}
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0].payload;
                        return (
                          <div className="custom-tooltip">
                            <div className="tooltip-title">{d.weekday}, {d.shortLabel}</div>
                            <div className="tooltip-row">
                              <span>Official daily ensemble</span>
                              <span className="tooltip-val">{d.dailyEnsemble.toLocaleString()}</span>
                            </div>
                            <div className="tooltip-row">
                              <span>Sum of 24 hourly forecasts</span>
                              <span className="tooltip-val">{d.hourlySum.toLocaleString()}</span>
                            </div>
                            <div className="tooltip-row">
                              <span>Difference</span>
                              <span className="tooltip-val" style={{ color: d.diffPct >= 0 ? 'var(--accent-orange)' : 'var(--accent-blue)' }}>
                                {d.diffPct > 0 ? '+' : ''}{d.diffPct}% ({d.diffBikes > 0 ? '+' : ''}{d.diffBikes})
                              </span>
                            </div>
                          </div>
                        );
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '0.78rem' }} />
                    <Bar dataKey="dailyEnsemble" name="Daily Ensemble (official)" fill="#FCA92B" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                    <Bar dataKey="hourlySum" name="Hourly Sum (stretch)" fill="#7600CD" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="callout callout-yellow" style={{ marginBottom: 14 }}>
            <AlertCircle size={19} className="callout-icon" style={{ color: '#000000' }} />
            <div>
              <strong>Which weekly total is official?</strong> Across <strong>49 fully scored days</strong>,
              the daily ensemble achieves lower daily-level MAE in backtesting (<strong>436</strong>{' '}
              vs <strong>459</strong> for summed hourly forecasts). Therefore,{' '}
              <strong>12,528 remains the official weekly forecast</strong>; the hourly forecast
              communicates within-day shape and rush-hour timing, not a replacement headline number.
            </div>
          </div>

          <div className="callout callout-purple">
            <div>
              <strong>How to use this (closure windows):</strong> Put short closures in the
              lowest-traffic windows — <strong>midnight–6 AM (~18/h)</strong> or{' '}
              <strong>weekday 10 AM–3 PM (~80/h)</strong>. Avoid{' '}
              <strong>weekday 7–9 AM and 4–6 PM (~260/h at the peaks)</strong>.
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
