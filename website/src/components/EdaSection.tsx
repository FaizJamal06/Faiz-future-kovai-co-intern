import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  LineChart,
  Line,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { AlertTriangle, BarChart3, Image as ImageIcon } from 'lucide-react';
import type { DailyTrendPoint, FigureInfo } from '../types';
import { Reveal } from './Reveal';

interface EdaSectionProps {
  dailyTrend: DailyTrendPoint[];
  summerPeaks: { year: number; date: string; peakMa28: number }[];
  commuter: {
    weekdayVsWeekendRatio: number;
    weekdayMean: number;
    weekendMean: number;
    byDayOfWeek: { day: string; avg: number; isWeekend: boolean }[];
    byHour: { hour: number; label: string; weekday: number; weekend: number }[];
  };
  seasonality: {
    ratioJulDec: number;
    julAvg: number;
    decAvg: number;
    byMonth: { month: string; monthNum: number; avg: number }[];
  };
  yoy: { year: string; total: number; totalK: number; yoyPct: number | null }[];
  counterChange: { month: string; westShare: number | null; nightShare: number | null; yoyGrowth: number | null }[];
  holidays: { name: string; medianPct: number; count: number; minPct: number; maxPct: number; isMajor: boolean }[];
  sidewalks: {
    preOverallWestPct: number;
    postOverallWestPct: number;
    preByHour: { hour: number; label: string; west: number; east: number; westShare: number }[];
    postByHour: { hour: number; label: string; west: number; east: number; westShare: number }[];
  };
  variability: {
    overallMedianPct: number;
    winterPct: number;
    summerPct: number;
    pctDaysBelowMinus25: number;
    byMonth: { month: string; monthNum: number; typicalMissPct: number; highlight: boolean }[];
  };
  onOpenFigure: (fig: FigureInfo) => void;
}

type EdaTab = 'commuter' | 'midweek' | 'seasonality' | 'growth' | 'holidays' | 'sidewalks' | 'variability';

const TABS: { id: EdaTab; label: string }[] = [
  { id: 'commuter', label: '1. Commuter Profile' },
  { id: 'midweek', label: '2. Midweek Peak' },
  { id: 'seasonality', label: '3. Seasonality' },
  { id: 'growth', label: '4. Growth & Counter Caveat' },
  { id: 'holidays', label: '5. Holiday Effects' },
  { id: 'sidewalks', label: '6. West vs East' },
  { id: 'variability', label: '7. Day-to-Day Swings' },
];

export const EdaSection: React.FC<EdaSectionProps> = ({
  dailyTrend,
  summerPeaks,
  commuter,
  seasonality,
  yoy,
  counterChange,
  holidays,
  sidewalks,
  variability,
  onOpenFigure,
}) => {
  const [activeTab, setActiveTab] = useState<EdaTab>('commuter');
  const [hourFilter, setHourFilter] = useState<'both' | 'weekday' | 'weekend'>('both');
  const [seasonView, setSeasonView] = useState<'monthly' | 'trend'>('monthly');
  const [sidewalkPeriod, setSidewalkPeriod] = useState<'pre' | 'post'>('pre');

  // Thin daily points for trend chart clarity while preserving every 2nd day + all imputed days
  const trendDisplay = dailyTrend.filter((d, i) => i % 2 === 0 || d.imputedDay);

  return (
    <section id="eda" className="section section-alt">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <div className="section-kicker">Exploratory Data Analysis</div>
            <h2 className="section-title">Seven insights and actions for the city transport team</h2>
            <p className="section-subtitle">
              Each chart leads with its takeaway (Clear, Color, Claim, Cause, Context) and pairs the
              finding with a concrete operational action. Select any insight below to explore
              interactively or open the original report figure.
            </p>
          </div>

          {/* Insight Selector Tabs */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 8,
              marginBottom: 24,
            }}
            role="tablist"
            aria-label="EDA insights"
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={activeTab === t.id}
                className={`seg-btn ${activeTab === t.id ? 'active' : ''}`}
                style={{
                  border: activeTab === t.id ? '1px solid #FCA92B' : '1px solid var(--border-strong)',
                  background: activeTab === t.id ? '#FCA92B' : 'var(--surface)',
                  color: activeTab === t.id ? '#000000' : 'var(--text-secondary)',
                  padding: '9px 14px',
                }}
                onClick={() => setActiveTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* TAB 1: COMMUTER PATTERNS */}
          {activeTab === 'commuter' && (
            <div className="chart-card">
              <div className="chart-header">
                <div>
                  <span className="badge badge-yellow-soft" style={{ marginBottom: 8 }}>Insight 1 · Commuter Bridge</span>
                  <h3 className="chart-claim">
                    Weekdays carry 1.6× weekend traffic, peaking at 8 AM (384/h) and 5 PM (436/h)
                  </h3>
                  <p className="chart-context">
                    The average weekday carries 1.6× the average weekend day; 5 PM (436/h) is the
                    biggest hour of the average weekday. In Nov–Feb 8 AM is slightly bigger (
                    <strong>278/h</strong> vs <strong>271/h</strong> at 5 PM), and in Dec–Jan the
                    evening peak falls <strong>after dark</strong> (general knowledge, not from the
                    data). Holidays and imputed hours excluded.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                  <div className="segmented">
                    <button className={`seg-btn ${hourFilter === 'both' ? 'active' : ''}`} onClick={() => setHourFilter('both')}>
                      Both
                    </button>
                    <button className={`seg-btn ${hourFilter === 'weekday' ? 'active' : ''}`} onClick={() => setHourFilter('weekday')}>
                      Weekday
                    </button>
                    <button className={`seg-btn ${hourFilter === 'weekend' ? 'active' : ''}`} onClick={() => setHourFilter('weekend')}>
                      Weekend
                    </button>
                  </div>
                  <button
                    className="btn-ghost-sm"
                    onClick={() =>
                      onOpenFigure({
                        filename: '03_commuter_effect_weekday_hour.png',
                        title: 'Commuter Effect — Day of Week & Hourly Profile',
                        caption: 'Original figure showing daily averages (Mon–Sun) beside weekday and weekend hourly curves.',
                      })
                    }
                  >
                    <ImageIcon size={14} /> Original chart
                  </button>
                </div>
              </div>

              <div className="grid-2" style={{ gap: 24 }}>
                <div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 8 }}>
                    Average bikes per day (normal days)
                  </div>
                  <div style={{ width: '100%', height: 290 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={commuter.byDayOfWeek} margin={{ top: 10, right: 8, left: -6, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                        <XAxis dataKey="day" tick={{ fill: 'var(--chart-axis)', fontSize: 12 }} axisLine={{ stroke: 'var(--border)' }} tickLine={false} />
                        <YAxis tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 4000]} />
                        <Tooltip
                          cursor={{ fill: 'var(--surface-hover)', opacity: 0.45 }}
                          content={({ active, payload }) => {
                            if (!active || !payload?.length) return null;
                            const d = payload[0].payload;
                            return (
                              <div className="custom-tooltip">
                                <div className="tooltip-title">{d.day} ({d.isWeekend ? 'Weekend' : 'Weekday'})</div>
                                <div className="tooltip-row">
                                  <span>Average/day</span>
                                  <span className="tooltip-val">{d.avg.toLocaleString()} bikes</span>
                                </div>
                              </div>
                            );
                          }}
                        />
                        <Bar dataKey="avg" radius={[5, 5, 0, 0]} maxBarSize={44} isAnimationActive={false}>
                          {commuter.byDayOfWeek.map((entry) => (
                            <Cell key={entry.day} fill={entry.isWeekend ? 'var(--accent-grey)' : '#3B7FE9'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 8 }}>
                    Average bikes per hour (0–23)
                  </div>
                  <div style={{ width: '100%', height: 290 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={commuter.byHour} margin={{ top: 10, right: 12, left: -6, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                        <XAxis dataKey="hour" tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} axisLine={{ stroke: 'var(--border)' }} tickLine={false} ticks={[0, 3, 6, 8, 12, 14, 17, 20, 23]} />
                        <YAxis tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 480]} />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (!active || !payload?.length) return null;
                            const d = payload[0].payload;
                            return (
                              <div className="custom-tooltip">
                                <div className="tooltip-title">{d.label}</div>
                                {(hourFilter === 'both' || hourFilter === 'weekday') && (
                                  <div className="tooltip-row">
                                    <span className="tooltip-label"><span className="swatch" style={{ background: 'var(--accent-blue)' }} /> Weekday</span>
                                    <span className="tooltip-val">{d.weekday.toFixed(0)}/h</span>
                                  </div>
                                )}
                                {(hourFilter === 'both' || hourFilter === 'weekend') && (
                                  <div className="tooltip-row">
                                    <span className="tooltip-label"><span className="swatch" style={{ background: 'var(--accent-orange)' }} /> Weekend</span>
                                    <span className="tooltip-val">{d.weekend.toFixed(0)}/h</span>
                                  </div>
                                )}
                              </div>
                            );
                          }}
                        />
                        {(hourFilter === 'both' || hourFilter === 'weekday') && (
                          <Line type="monotone" dataKey="weekday" stroke="var(--accent-blue)" strokeWidth={2.5} dot={{ r: 2 }} activeDot={{ r: 5 }} isAnimationActive={false} />
                        )}
                        {(hourFilter === 'both' || hourFilter === 'weekend') && (
                          <Line type="monotone" dataKey="weekend" stroke="var(--accent-orange)" strokeWidth={2.5} dot={{ r: 2 }} activeDot={{ r: 5 }} isAnimationActive={false} />
                        )}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="callout callout-yellow" style={{ marginTop: 18, fontSize: '0.88rem' }}>
                <div>
                  <strong>Action (transport team):</strong> Keep weekday 7–9 AM and 4–6 PM free of
                  works; prioritise lighting on the bridge and its approaches for the dark winter
                  evening peak (Nov–Feb 5 PM: 271/h).
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MIDWEEK PEAK (NEW INSIGHT 2) */}
          {activeTab === 'midweek' && (
            <div className="chart-card">
              <div className="chart-header">
                <div>
                  <span className="badge badge-yellow-soft" style={{ marginBottom: 8 }}>Insight 2 · Midweek Peak</span>
                  <h3 className="chart-claim">
                    Tue–Thu average ~3,500/day; Monday (2,936) is 16% lower and Friday (2,732) 22% lower
                  </h3>
                  <p className="chart-context">
                    Average daily crossings by weekday on normal days (holidays and imputed outage
                    days excluded). Consistent with hybrid-work patterns (office days midweek), though
                    counts alone cannot prove why.
                  </p>
                </div>
                <button
                  className="btn-ghost-sm"
                  onClick={() =>
                    onOpenFigure({
                      filename: '03_commuter_effect_weekday_hour.png',
                      title: 'Commuter Effect — Day of Week Averages',
                      caption: 'Original chart showing Tue–Thu peak (~3,500/day) vs Mon (−16%) and Fri (−22%).',
                    })
                  }
                >
                  <ImageIcon size={14} /> Original chart
                </button>
              </div>

              <div style={{ width: '100%', height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={commuter.byDayOfWeek} margin={{ top: 12, right: 12, left: -4, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                    <XAxis dataKey="day" tick={{ fill: 'var(--chart-axis)', fontSize: 12 }} axisLine={{ stroke: 'var(--border)' }} tickLine={false} />
                    <YAxis tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 4000]} />
                    <Tooltip
                      cursor={{ fill: 'var(--surface-hover)', opacity: 0.45 }}
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0].payload as { day: string; avg: number; isWeekend: boolean };
                        const pctVsMid = Math.round((d.avg / 3497 - 1) * 100);
                        return (
                          <div className="custom-tooltip">
                            <div className="tooltip-title">{d.day}</div>
                            <div className="tooltip-row">
                              <span>Average crossings/day</span>
                              <span className="tooltip-val">{d.avg.toLocaleString()}</span>
                            </div>
                            <div className="tooltip-row">
                              <span>vs Tue–Thu (~3,500)</span>
                              <span className="tooltip-val">{pctVsMid > 0 ? '+' : ''}{pctVsMid}%</span>
                            </div>
                          </div>
                        );
                      }}
                    />
                    <Bar dataKey="avg" radius={[5, 5, 0, 0]} maxBarSize={56} isAnimationActive={false}>
                      {commuter.byDayOfWeek.map((entry) => {
                        const isMidweek = entry.day === 'Tue' || entry.day === 'Wed' || entry.day === 'Thu';
                        return (
                          <Cell
                            key={entry.day}
                            fill={isMidweek ? '#FCA92B' : entry.isWeekend ? 'var(--accent-grey)' : '#3B7FE9'}
                          />
                        );
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="callout callout-yellow" style={{ marginTop: 18, fontSize: '0.88rem' }}>
                <div>
                  <strong>Action (transport team):</strong> Schedule unavoidable weekday closures on
                  Mondays or Fridays, not Tue–Thu. (Forecast note: Dec 1–7 mirrors this shape —
                  Tue–Thu ~2,120/day; Mon −11%, Fri −20%.)
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SEASONALITY */}
          {activeTab === 'seasonality' && (
            <div className="chart-card">
              <div className="chart-header">
                <div>
                  <span className="badge badge-blue" style={{ marginBottom: 8 }}>Insight 3 · Yearly Seasonality</span>
                  <h3 className="chart-claim">
                    {seasonView === 'monthly'
                      ? 'July averages 2.7× December traffic (3,768 vs 1,408 bikes/day)'
                      : 'Strong yearly cycle — 2026 summer 28-day peak (5,033/day) sat 16% above 2025'}
                  </h3>
                  <p className="chart-context">
                    {seasonView === 'monthly'
                      ? 'Complete years only (2023–2025) so 2026 (which lacks December and is higher overall) does not distort seasonal ratios. Traffic declines steadily from August.'
                      : 'Daily totals (every 2nd day plotted for clarity, all imputed outage days retained) overlaid with the 28-day centered moving average across Jan 2023 – Nov 2026.'}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                  <div className="segmented">
                    <button className={`seg-btn ${seasonView === 'monthly' ? 'active' : ''}`} onClick={() => setSeasonView('monthly')}>
                      Monthly mean
                    </button>
                    <button className={`seg-btn ${seasonView === 'trend' ? 'active' : ''}`} onClick={() => setSeasonView('trend')}>
                      4-year daily trend
                    </button>
                  </div>
                  <button
                    className="btn-ghost-sm"
                    onClick={() =>
                      onOpenFigure({
                        filename: seasonView === 'monthly' ? '04_month_of_year.png' : '01_daily_trend_seasonality.png',
                        title: seasonView === 'monthly' ? 'Monthly Seasonality (2023–2025)' : 'Daily Trend & 28-Day Centered Average',
                        caption:
                          seasonView === 'monthly'
                            ? 'Complete years only (2023–2025), highlighting July peak (3,768) vs December trough (1,408).'
                            : 'Full daily series Jan 2023 – Nov 2026 showing 28-day peaks of 3,842 (2023), 3,830 (2024), 4,355 (2025), and 5,033 (2026).',
                      })
                    }
                  >
                    <ImageIcon size={14} /> Original chart
                  </button>
                </div>
              </div>

              {seasonView === 'monthly' ? (
                <div style={{ width: '100%', height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={seasonality.byMonth} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                      <XAxis dataKey="month" tick={{ fill: 'var(--chart-axis)', fontSize: 12 }} axisLine={{ stroke: 'var(--border)' }} tickLine={false} />
                      <YAxis tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 4200]} />
                      <Tooltip
                        cursor={{ fill: 'var(--surface-hover)', opacity: 0.45 }}
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const d = payload[0].payload;
                          return (
                            <div className="custom-tooltip">
                              <div className="tooltip-title">{d.month} (2023–2025 mean)</div>
                              <div className="tooltip-row">
                                <span>Average crossings/day</span>
                                <span className="tooltip-val">{d.avg.toLocaleString()}</span>
                              </div>
                            </div>
                          );
                        }}
                      />
                      <Bar dataKey="avg" radius={[5, 5, 0, 0]} maxBarSize={46} isAnimationActive={false}>
                        {seasonality.byMonth.map((m) => (
                          <Cell
                            key={m.month}
                            fill={m.monthNum === 7 ? '#FCA92B' : m.monthNum === 12 ? '#ED7B2F' : 'var(--accent-grey)'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <>
                  <div style={{ width: '100%', height: 320 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={trendDisplay} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                        <XAxis dataKey="date" tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} tickLine={false} axisLine={{ stroke: 'var(--border)' }} minTickGap={55} tickFormatter={(v: string) => v.slice(0, 7)} />
                        <YAxis tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} tickLine={false} axisLine={false} domain={[0, 7600]} />
                        <ReferenceLine x="2025-07-01" stroke="var(--accent-orange)" strokeDasharray="4 4" label={{ value: 'Counter change?', position: 'insideTopRight', fill: 'var(--accent-orange)', fontSize: 10 }} />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (!active || !payload?.length) return null;
                            const d = payload[0].payload as DailyTrendPoint;
                            return (
                              <div className="custom-tooltip">
                                <div className="tooltip-title">{d.date}</div>
                                <div className="tooltip-row">
                                  <span>Daily total</span>
                                  <span className="tooltip-val">{d.total.toLocaleString()}</span>
                                </div>
                                {d.ma28 !== null && (
                                  <div className="tooltip-row">
                                    <span>28-day centered avg</span>
                                    <span className="tooltip-val" style={{ color: 'var(--text-primary)' }}>{Math.round(d.ma28).toLocaleString()}</span>
                                  </div>
                                )}
                                {d.imputedDay && <div style={{ color: 'var(--kovai-orange)', fontSize: '0.76rem', marginTop: 4 }}>Imputed outage day</div>}
                                {d.holiday && <div style={{ color: 'var(--kovai-purple)', fontSize: '0.76rem', marginTop: 4 }}>{d.holiday}</div>}
                              </div>
                            );
                          }}
                        />
                        <Line type="monotone" dataKey="total" stroke="var(--accent-grey)" strokeWidth={1} dot={false} strokeOpacity={0.7} isAnimationActive={false} />
                        <Line type="monotone" dataKey="ma28" stroke="#FCA92B" strokeWidth={2.8} dot={false} isAnimationActive={false} />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid-4" style={{ marginTop: 14 }}>
                    {summerPeaks.map((p) => (
                      <div key={p.year} className="card-subtle" style={{ padding: '12px 14px' }}>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                          {p.year} Summer Peak (28-d)
                        </div>
                        <div className="num" style={{ fontSize: '1.15rem', fontWeight: 700, color: p.year === 2026 ? '#ED7B2F' : 'var(--text-primary)' }}>
                          {p.peakMa28.toLocaleString()}/day
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <div className="callout callout-yellow" style={{ marginTop: 18, fontSize: '0.88rem' }}>
                <div>
                  <strong>Action (transport team):</strong> Do long works and full closures in
                  Dec–Feb, when the fewest riders are affected.
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: YOY GROWTH + COUNTER CHANGE CAVEAT */}
          {activeTab === 'growth' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="callout callout-orange">
                <AlertTriangle size={20} className="callout-icon" style={{ color: 'var(--accent-orange)' }} />
                <div>
                  <strong style={{ color: 'var(--text-primary)' }}>Critical Measurement Caveat — Do NOT read all of +22.2% as proven bike growth:</strong>
                  <br />
                  The West sidewalk&apos;s share of Total dropped from <strong>63% to 29% overnight on July 1, 2025</strong>{' '}
                  (29% is the Jul–Dec 2025 average; <strong>42% in 2026</strong>) without a jump in
                  Total. Night-time share (22:00–05:59) rose from <strong>4.2% to 7.1%</strong> from{' '}
                  <strong>~23 Oct 2025</strong>, and around mid-Dec 2025 YoY growth stepped from +10%
                  to +26%. The dataset is titled{' '}
                  <em>&ldquo;Fremont Bridge - Combined Bicycle and Scooter Counter&rdquo;</em>{' '}
                  (65db-xm6k) while its description mentions only bicycles. A measurement change (such
                  as scooter counting) is plausible, <strong>but unconfirmed</strong>.
                </div>
              </div>

              <div className="chart-card">
                <div className="chart-header">
                  <div>
                    <span className="badge badge-orange" style={{ marginBottom: 8 }}>Insight 4 · Measured Growth (With Caveat)</span>
                    <h3 className="chart-claim">
                      Measured Jan–Nov crossings rose +2.9% (2024), +10.3% (2025), and +22.2% (2026)
                    </h3>
                    <p className="chart-context">
                      Like-for-like Jan–Nov totals (since 2026 ends Nov 30). Compare alongside the
                      monthly counter diagnostic below.
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      className="btn-ghost-sm"
                      onClick={() =>
                        onOpenFigure({
                          filename: '02_year_over_year.png',
                          title: 'Year-over-Year Jan–Nov Crossings (2023–2026)',
                          caption: 'Like-for-like Jan–Nov totals; 2026 reflects measured counts including any post-2025 counter change.',
                        })
                      }
                    >
                      <ImageIcon size={14} /> YoY chart
                    </button>
                    <button
                      className="btn-ghost-sm"
                      onClick={() =>
                        onOpenFigure({
                          filename: '10_measurement_check.png',
                          title: 'Counter Change Diagnostic (West Share & Night Share)',
                          caption: 'Shows the 1 Jul 2025 drop in West share (63% → 29% Jul–Dec 2025 avg; 42% in 2026) and night share rise (4.2% → 7.1% from ~23 Oct 2025).',
                        })
                      }
                    >
                      <ImageIcon size={14} /> Diagnostic chart
                    </button>
                  </div>
                </div>

                <div style={{ width: '100%', height: 240, marginBottom: 24 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={yoy} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                      <XAxis dataKey="year" tick={{ fill: 'var(--chart-axis)', fontSize: 12 }} axisLine={{ stroke: 'var(--border)' }} tickLine={false} />
                      <YAxis tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 1400]} tickFormatter={(v) => `${v}k`} />
                      <Tooltip
                        cursor={{ fill: 'var(--surface-hover)', opacity: 0.45 }}
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const d = payload[0].payload;
                          return (
                            <div className="custom-tooltip">
                              <div className="tooltip-title">{d.year} (Jan–Nov)</div>
                              <div className="tooltip-row">
                                <span>Total crossings</span>
                                <span className="tooltip-val">{d.total.toLocaleString()}</span>
                              </div>
                              {d.yoyPct !== null && (
                                <div className="tooltip-row">
                                  <span>vs prior year</span>
                                  <span className="tooltip-val" style={{ color: d.year === '2026' ? '#ED7B2F' : '#36C174' }}>
                                    +{d.yoyPct}%
                                  </span>
                                </div>
                              )}
                            </div>
                          );
                        }}
                      />
                      <Bar dataKey="totalK" radius={[6, 6, 0, 0]} maxBarSize={68} isAnimationActive={false}>
                        {yoy.map((r) => (
                          <Cell
                            key={r.year}
                            fill={r.year === '2026' ? '#FCA92B' : r.year === '2025' ? '#3B7FE9' : 'var(--accent-grey)'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid-2" style={{ gap: 22 }}>
                  <div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
                      West sidewalk share fell 63% → 29% Jul–Dec 2025 avg (42% in 2026)
                    </div>
                    <div style={{ width: '100%', height: 220 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={counterChange} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                          <XAxis dataKey="month" tick={{ fill: 'var(--chart-axis)', fontSize: 10 }} tickLine={false} axisLine={{ stroke: 'var(--border)' }} interval={9} />
                          <YAxis tick={{ fill: 'var(--chart-axis)', fontSize: 10 }} tickLine={false} axisLine={false} domain={[0, 80]} tickFormatter={(v) => `${v}%`} />
                          <ReferenceLine x="2025-07" stroke="var(--accent-orange)" strokeDasharray="4 4" />
                          <Tooltip
                            content={({ active, payload }) => {
                              if (!active || !payload?.length) return null;
                              const d = payload[0].payload;
                              return (
                                <div className="custom-tooltip">
                                  <div className="tooltip-title">{d.month}</div>
                                  <div className="tooltip-row">
                                    <span>West share of Total</span>
                                    <span className="tooltip-val">{d.westShare}%</span>
                                  </div>
                                </div>
                              );
                            }}
                          />
                          <Line type="monotone" dataKey="westShare" stroke="var(--accent-blue)" strokeWidth={2.2} dot={false} isAnimationActive={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
                      Night-time share (22:00–05:59) climbed 4.2% → 7.1% from ~23 Oct 2025
                    </div>
                    <div style={{ width: '100%', height: 220 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={counterChange} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                          <XAxis dataKey="month" tick={{ fill: 'var(--chart-axis)', fontSize: 10 }} tickLine={false} axisLine={{ stroke: 'var(--border)' }} interval={9} />
                          <YAxis tick={{ fill: 'var(--chart-axis)', fontSize: 10 }} tickLine={false} axisLine={false} domain={[0, 10]} tickFormatter={(v) => `${v}%`} />
                          <ReferenceLine x="2025-10" stroke="var(--accent-orange)" strokeDasharray="4 4" />
                          <Tooltip
                            content={({ active, payload }) => {
                              if (!active || !payload?.length) return null;
                              const d = payload[0].payload;
                              return (
                                <div className="custom-tooltip">
                                  <div className="tooltip-title">{d.month}</div>
                                  <div className="tooltip-row">
                                    <span>Night share (22:00–05:59)</span>
                                    <span className="tooltip-val">{d.nightShare}%</span>
                                  </div>
                                </div>
                              );
                            }}
                          />
                          <Line type="monotone" dataKey="nightShare" stroke="var(--accent-orange)" strokeWidth={2.2} dot={false} isAnimationActive={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                <div className="callout callout-yellow" style={{ marginTop: 18, fontSize: '0.88rem' }}>
                  <div>
                    <strong>Action (transport team):</strong> Confirm with the counter&apos;s maintainer
                    what changed between Jul and Dec 2025 (e.g. scooters now counted) before quoting
                    2026 growth in funding cases.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: HOLIDAY EFFECTS */}
          {activeTab === 'holidays' && (
            <div className="chart-card">
              <div className="chart-header">
                <div>
                  <span className="badge badge-purple" style={{ marginBottom: 8 }}>Insight 5 · Unequal Holiday Dips</span>
                  <h3 className="chart-claim">
                    Christmas cuts traffic by 93% and Thanksgiving by 71%; Columbus Day drops just 3%
                  </h3>
                  <p className="chart-context">
                    Median percentage change vs a normal same weekday across ±4 weeks (3–5 years per
                    holiday). Purple bars denote &ldquo;major&rdquo; holidays (dip ≥ 30%) separated from minor
                    holidays in forecasting.
                  </p>
                </div>
                <button
                  className="btn-ghost-sm"
                  onClick={() =>
                    onOpenFigure({
                      filename: '06_holiday_dips.png',
                      title: 'Holiday Traffic Reductions vs Normal Same Weekday',
                      caption: 'Original chart highlighting major holidays (dip ≥ 30%) in blue vs minor holidays in gray.',
                    })
                  }
                >
                  <ImageIcon size={14} /> Original chart
                </button>
              </div>

              <div style={{ width: '100%', height: 430 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={holidays}
                    layout="vertical"
                    margin={{ top: 4, right: 24, left: 10, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--chart-grid)" />
                    <XAxis type="number" domain={[-100, 5]} tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} axisLine={{ stroke: 'var(--border)' }} tickLine={false} tickFormatter={(v) => `${v}%`} />
                    <YAxis type="category" dataKey="name" width={132} tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <ReferenceLine x={-30} stroke="var(--accent-orange)" strokeDasharray="4 4" label={{ value: '−30% major cutoff', position: 'insideTopRight', fill: 'var(--accent-orange)', fontSize: 10 }} />
                    <Tooltip
                      cursor={{ fill: 'var(--surface-hover)', opacity: 0.4 }}
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0].payload;
                        return (
                          <div className="custom-tooltip">
                            <div className="tooltip-title">{d.name}</div>
                            <div className="tooltip-row">
                              <span>Median change</span>
                              <span className="tooltip-val" style={{ color: d.isMajor ? '#7600CD' : 'var(--text-primary)' }}>
                                {d.medianPct > 0 ? '+' : ''}{d.medianPct.toFixed(1)}%
                              </span>
                            </div>
                            <div className="tooltip-row">
                              <span>Observed range</span>
                              <span className="tooltip-val">{d.minPct.toFixed(0)}% to {d.maxPct.toFixed(0)}%</span>
                            </div>
                            <div className="tooltip-row">
                              <span>Years observed</span>
                              <span className="tooltip-val">n = {d.count}</span>
                            </div>
                            <div style={{ marginTop: 4, fontSize: '0.75rem', color: d.isMajor ? '#7600CD' : 'var(--text-dim)', fontWeight: 600 }}>
                              {d.isMajor ? 'Major holiday flag (≤ −30%)' : 'Minor holiday flag (> −30%)'}
                            </div>
                          </div>
                        );
                      }}
                    />
                    <Bar dataKey="medianPct" radius={[4, 0, 0, 4]} barSize={19} isAnimationActive={false}>
                      {holidays.map((h) => (
                        <Cell key={h.name} fill={h.isMajor ? '#7600CD' : 'var(--accent-grey)'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="callout callout-yellow" style={{ marginTop: 18, fontSize: '0.88rem' }}>
                <div>
                  <strong>Action (transport team):</strong> Use Christmas Day and Thanksgiving for
                  short closures; treat minor holidays like Columbus Day as normal weekdays.
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: WEST VS EAST SIDEWALK */}
          {activeTab === 'sidewalks' && (
            <div className="chart-card">
              <div className="chart-header">
                <div>
                  <span className="badge badge-blue" style={{ marginBottom: 8 }}>Insight 6 · Sidewalk Distribution</span>
                  <h3 className="chart-claim">
                    {sidewalkPeriod === 'pre'
                      ? 'Before Jul 2025, the West sidewalk carried 65% of weekday traffic (74% at 5 PM)'
                      : 'Post-Jul 2025 readings flipped — NOT comparable to pre-July 2025 proportions'}
                  </h3>
                  <p className="chart-context">
                    {sidewalkPeriod === 'pre'
                      ? 'Weekday hourly averages, Jan 2023 – Jun 2025 (before the counter regime change). West averaged 64% at 8 AM and 74% at 5 PM.'
                      : 'Shown purely for transparency: after the abrupt July 1, 2025 break, West dropped to ' + sidewalks.postOverallWestPct + '% overall. Do not interpret as riders switching sides.'}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                  <div className="segmented">
                    <button className={`seg-btn ${sidewalkPeriod === 'pre' ? 'active' : ''}`} onClick={() => setSidewalkPeriod('pre')}>
                      Pre-Jul 2025 (valid)
                    </button>
                    <button className={`seg-btn ${sidewalkPeriod === 'post' ? 'active' : ''}`} onClick={() => setSidewalkPeriod('post')}>
                      Post-Jul 2025 (caveat)
                    </button>
                  </div>
                  <button
                    className="btn-ghost-sm"
                    onClick={() =>
                      onOpenFigure({
                        filename: '05_east_vs_west_by_hour.png',
                        title: 'West vs East Sidewalk — Pre-July 2025 Weekdays',
                        caption: 'Original chart restricted to Jan 2023 – Jun 2025 so two counter regimes are not mixed.',
                      })
                    }
                  >
                    <ImageIcon size={14} /> Original chart
                  </button>
                </div>
              </div>

              {sidewalkPeriod === 'post' && (
                <div className="callout callout-orange" style={{ marginBottom: 16 }}>
                  <AlertTriangle size={18} className="callout-icon" style={{ color: 'var(--accent-orange)' }} />
                  <div>
                    <strong>Regime change warning:</strong> Sidewalk proportions are not directly
                    comparable across July 1, 2025 (D35). Forecasting therefore uses the combined{' '}
                    <code>Total</code> column only.
                  </div>
                </div>
              )}

              <div style={{ width: '100%', height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={sidewalkPeriod === 'pre' ? sidewalks.preByHour : sidewalks.postByHour}
                    margin={{ top: 10, right: 12, left: -4, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                    <XAxis dataKey="hour" tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} axisLine={{ stroke: 'var(--border)' }} tickLine={false} ticks={[0, 3, 6, 8, 12, 15, 17, 20, 23]} />
                    <YAxis tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 360]} />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0].payload;
                        return (
                          <div className="custom-tooltip">
                            <div className="tooltip-title">{d.label} (Weekdays)</div>
                            <div className="tooltip-row">
                              <span className="tooltip-label"><span className="swatch" style={{ background: 'var(--accent-blue)' }} /> West</span>
                              <span className="tooltip-val">{d.west.toFixed(0)}/h ({d.westShare}%)</span>
                            </div>
                            <div className="tooltip-row">
                              <span className="tooltip-label"><span className="swatch" style={{ background: 'var(--accent-orange)' }} /> East</span>
                              <span className="tooltip-val">{d.east.toFixed(0)}/h ({(100 - d.westShare).toFixed(1)}%)</span>
                            </div>
                          </div>
                        );
                      }}
                    />
                    <Line type="monotone" dataKey="west" stroke="var(--accent-blue)" strokeWidth={2.5} dot={{ r: 2 }} isAnimationActive={false} />
                    <Line type="monotone" dataKey="east" stroke="var(--accent-orange)" strokeWidth={2.5} dot={{ r: 2 }} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display: 'flex', gap: 18, marginTop: 10, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span className="swatch" style={{ background: 'var(--accent-blue)' }} /> West sidewalk ({sidewalkPeriod === 'pre' ? `${sidewalks.preOverallWestPct}% overall` : `${sidewalks.postOverallWestPct}% overall`})
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span className="swatch" style={{ background: 'var(--accent-orange)' }} /> East sidewalk ({sidewalkPeriod === 'pre' ? `${(100 - sidewalks.preOverallWestPct).toFixed(1)}% overall` : `${(100 - sidewalks.postOverallWestPct).toFixed(1)}% overall`})
                </span>
              </div>
              <div className="callout callout-yellow" style={{ marginTop: 16, fontSize: '0.88rem' }}>
                <div>
                  <strong>Action (transport team):</strong> Never close the West sidewalk at the
                  evening peak; when one side must close, close the East.
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: DAY-TO-DAY RESIDUAL VARIABILITY */}
          {activeTab === 'variability' && (
            <div className="chart-card">
              <div className="chart-header">
                <div>
                  <span className="badge badge-orange" style={{ marginBottom: 8 }}>Insight 7 · Residual Variability</span>
                  <h3 className="chart-claim">
                    Normal winter days still swing ~25% from typical levels vs just ~5% in summer
                  </h3>
                  <p className="chart-context">
                    Median absolute deviation (%) from a normal same weekday across ±4 weeks, after
                    removing holidays and imputed days. Overall median: {variability.overallMedianPct}%;{' '}
                    {variability.pctDaysBelowMinus25}% of normal days fall &gt;25% below typical.
                  </p>
                </div>
                <button
                  className="btn-ghost-sm"
                  onClick={() =>
                    onOpenFigure({
                      filename: '07_weather_variability.png',
                      title: 'Day-to-Day Variability by Month (Proxy for Unmeasured Weather)',
                      caption: 'Upper bound on weather impact: includes weather, local events, and random noise since no weather dataset was supplied.',
                    })
                  }
                >
                  <ImageIcon size={14} /> Original chart
                </button>
              </div>

              <div style={{ width: '100%', height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={variability.byMonth} margin={{ top: 10, right: 12, left: -4, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                    <XAxis dataKey="month" tick={{ fill: 'var(--chart-axis)', fontSize: 12 }} axisLine={{ stroke: 'var(--border)' }} tickLine={false} />
                    <YAxis tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 30]} tickFormatter={(v) => `${v}%`} />
                    <Tooltip
                      cursor={{ fill: 'var(--surface-hover)', opacity: 0.45 }}
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0].payload;
                        return (
                          <div className="custom-tooltip">
                            <div className="tooltip-title">{d.month} residual swing</div>
                            <div className="tooltip-row">
                              <span>Median |deviation|</span>
                              <span className="tooltip-val">{d.typicalMissPct.toFixed(1)}%</span>
                            </div>
                          </div>
                        );
                      }}
                    />
                    <Bar dataKey="typicalMissPct" radius={[5, 5, 0, 0]} maxBarSize={46} isAnimationActive={false}>
                      {variability.byMonth.map((m) => (
                        <Cell
                          key={m.month}
                          fill={
                            m.monthNum === 12 || m.monthNum === 1
                              ? '#ED7B2F'
                              : m.monthNum === 7 || m.monthNum === 8
                                ? '#36C174'
                                : 'var(--accent-grey)'
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="callout callout-yellow" style={{ marginTop: 18, fontSize: '0.88rem' }}>
                <div>
                  <strong>Action (transport team):</strong> Record rain and temperature alongside the
                  counter, and plan winter staffing with the forecast&apos;s 80% band (forecast ×
                  0.75 to × 1.25, e.g. 1,590–2,671 on Tue 1 Dec), not the point forecast. (Residual
                  variation is an upper bound including events and noise, not a direct weather
                  measurement.)
                </div>
              </div>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
};
