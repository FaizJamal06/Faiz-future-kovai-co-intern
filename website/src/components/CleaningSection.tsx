import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { AlertTriangle, ChevronDown, ChevronUp, Image as ImageIcon, ShieldCheck } from 'lucide-react';
import type { FigureInfo, ImputedDay, OctNovDay } from '../types';
import { Reveal } from './Reveal';

interface CleaningSectionProps {
  cleaning: {
    totalHours: number;
    missingHoursRaw: number;
    imputedHoursTotal: number;
    imputedPct: number;
    completenessPct: number;
    linearHours: number;
    medianHours: number;
    outlierHours: number;
    outlierPct: number;
    dstHours: string[];
    outage2023: { start: string; end: string; hours: number };
    outage2026: { start: string; end: string; hours: number; zeroHours: number; partialEdgeHours: number };
    nov2026: {
      reportedTotal: number;
      filledTotal: number;
      understatedPct: number;
      outageWeekdayMean: number;
      countedWeekdayMean: number;
      diffPct: number;
    };
    imputedDays: ImputedDay[];
    octNovDaily: OctNovDay[];
  };
  onOpenFigure: (fig: FigureInfo) => void;
}

const MISSING_CASES = [
  {
    id: 'dst',
    badge: '4 hours · Linear interpolation',
    badgeClass: 'badge-blue',
    title: 'Daylight-Saving Spring-Forward Hours (2 AM in March)',
    summary:
      'Four non-existent 2 AM timestamps (2023–2026) were missing from the hourly grid.',
    why:
      'Traffic changes smoothly over 1–3 hours. Filling with linear interpolation preserves a regular 24-hour grid required by lag-168 hourly models, affecting daily totals by only 2–23 bikes (0.3–2.0%), rather than introducing fake zero hours that look like outages.',
    note: 'Fall-back 1 AM duplicates: 0 found. The single fall-back 1 AM row is 1.6–4.8× a normal Sunday 1 AM, confirming the city source already sums both hours.',
  },
  {
    id: 'apr2023',
    badge: '11 hours · Causal 4-week median',
    badgeClass: 'badge-yellow-soft',
    title: 'Separate 11-Hour Outage — April 18, 2023',
    summary:
      'A distinct daytime gap in April 2023 (separate from the November 2026 outage), missing 11 hourly observations.',
    why:
      'Because this gap exceeds 3 hours, linear interpolation would flatten the morning/afternoon commute shape. It was filled using the median of the same weekday and hour from the 4 normal weeks prior to April 18, 2023. The filled morning looks like a normal Tuesday, while the counted afternoon ran ~55% of normal (likely rain), and no retroactive weather scaling was applied (D12).',
    note: 'Flagged as an imputed day (≥ 4 filled hours). Located in 2023, outside the Oct–Nov 2026 forecast backtest window.',
  },
  {
    id: 'nov2026',
    badge: '135 hours · Hidden as zeros → Causal median',
    badgeClass: 'badge-orange',
    title: 'Hidden 5.5-Day Outage — November 12–18, 2026 (Incorrectly Reported as Zeros)',
    summary:
      '133 consecutive zero hours (71 in daytime, Nov 13 00:00 → Nov 18 12:00) plus 2 half-working edge hours (Nov 12 23:00 with 2 vs typical 42; Nov 18 13:00 with 28 vs typical 135).',
    why:
      'A bridge carrying ~3,000 bikes/day does not see zero weekday morning commuters. Leaving zeros in place would understate November 2026 by 21% (61,840 reported vs 78,290 filled) and poison lag-7 and lag-14 inputs right before the Dec 1–7 forecast. Every other zero run in the dataset is 1–5 overnight hours and remains a true zero.',
    note: 'All 6 outage days (Nov 13–18, 2026) are excluded from backtest scoring so models are never graded against our own imputed guesses.',
  },
  {
    id: 'outliers',
    badge: '1,408 hours (4.1%) · Flagged only, kept',
    badgeClass: 'badge-neutral',
    title: 'Statistical Outliers (Robust z-score |z| > 3.5)',
    summary:
      'Compared each hour against the median and MAD of the same weekday and hour across ±4 weeks.',
    why:
      'Median/MAD resists being dragged by the extreme values being detected. Holidays account for the sharpest drops (only ~17% of flagged hours); the rest likely reflect weather (rainy summer days or sunny late-winter days). These are real rider behavior, so they are kept—and holidays become explicit model features.',
    note: 'Total = East + West holds on every single row with 0 mismatches.',
  },
];

export const CleaningSection: React.FC<CleaningSectionProps> = ({ cleaning, onOpenFigure }) => {
  const [viewMode, setViewMode] = useState<'after' | 'before'>('after');
  const [openCase, setOpenCase] = useState<string>('nov2026');

  const chartData = cleaning.octNovDaily.map((d) => ({
    ...d,
    shortDate: d.date.slice(5),
    displayVal: viewMode === 'after' ? d.total : d.reported,
  }));

  return (
    <section id="cleaning" className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <div className="section-kicker">Data Quality &amp; Cleaning</div>
            <h2 className="section-title">
              99.6% complete — once a hidden 135-hour outage masked as zeros is exposed
            </h2>
            <p className="section-subtitle">
              All 34,320 hourly rows were audited before analysis. Only 15 hours were naturally blank
              (4 DST + 11h April 2023 outage), yet a separate 135-hour counter outage in November 2026
              appeared as zeros.
            </p>
          </div>

          <div className="grid-4" style={{ marginBottom: 28 }}>
            <div className="kpi-card">
              <div className="kpi-val num">34,320</div>
              <div className="kpi-label">Total hourly rows</div>
              <div className="kpi-sub">Regular 24h grid</div>
            </div>
            <div className="kpi-card kpi-blue">
              <div className="kpi-val num">15</div>
              <div className="kpi-label">Naturally missing hours</div>
              <div className="kpi-sub">4 DST + 11h Apr 2023 outage</div>
            </div>
            <div className="kpi-card kpi-orange">
              <div className="kpi-val num">135 h</div>
              <div className="kpi-label">Nov 2026 zero outage</div>
              <div className="kpi-sub">133 zero + 2 partial edge hours</div>
            </div>
            <div className="kpi-card kpi-green">
              <div className="kpi-val num">150</div>
              <div className="kpi-label">Total filled hours (0.44%)</div>
              <div className="kpi-sub">All flagged · 7 imputed days</div>
            </div>
          </div>

          {/* Interactive Before vs After Imputation Chart */}
          <div className="chart-card" style={{ marginBottom: 24 }}>
            <div className="chart-header">
              <div>
                <h3 className="chart-claim">
                  {viewMode === 'after'
                    ? 'Causal fill puts Nov 13–18 outage weekdays at 3,439/day (+11% vs counted Nov weekdays)'
                    : 'Leaving the Nov 13–18 outage as zeros understates November by 21% (61,840 vs 78,290)'}
                </h3>
                <p className="chart-context">
                  Daily totals from Oct 1 to Nov 30, 2026. Toggle raw reported vs causally imputed values
                  to see why cleaning matters right before the Dec 1–7 forecast.
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <div className="segmented" role="group" aria-label="Before vs after imputation">
                  <button
                    className={`seg-btn ${viewMode === 'before' ? 'active' : ''}`}
                    onClick={() => setViewMode('before')}
                  >
                    Before (as reported)
                  </button>
                  <button
                    className={`seg-btn ${viewMode === 'after' ? 'active' : ''}`}
                    onClick={() => setViewMode('after')}
                  >
                    After (causal fill)
                  </button>
                </div>
                <button
                  className="btn-ghost-sm"
                  onClick={() =>
                    onOpenFigure({
                      filename: '00_imputation_check_oct_nov_2026.png',
                      title: 'Imputation Check — Oct–Nov 2026',
                      caption:
                        'Original report chart comparing counted days against the causally imputed 13–18 Nov 2026 outage days (donor weeks were the 4 normal weeks prior, which were busier).',
                    })
                  }
                >
                  <ImageIcon size={14} /> Original chart
                </button>
              </div>
            </div>

            <div style={{ width: '100%', height: 320 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 12, right: 12, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                  <XAxis
                    dataKey="shortDate"
                    tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
                    tickLine={false}
                    axisLine={{ stroke: 'var(--border)' }}
                    interval={6}
                  />
                  <YAxis
                    tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    domain={[0, 5600]}
                  />
                  <ReferenceLine
                    x="11-13"
                    stroke="var(--accent-orange)"
                    strokeDasharray="3 3"
                    label={{ value: 'Outage starts', position: 'insideTopRight', fill: 'var(--accent-orange)', fontSize: 10 }}
                  />
                  <Tooltip
                    cursor={{ fill: 'var(--surface-hover)', opacity: 0.45 }}
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const d = payload[0].payload as OctNovDay & { displayVal: number };
                      return (
                        <div className="custom-tooltip">
                          <div className="tooltip-title">
                            {d.date} ({d.weekday})
                          </div>
                          {d.holiday && (
                            <div style={{ fontSize: '0.76rem', color: 'var(--kovai-purple)', fontWeight: 600, marginBottom: 4 }}>
                              Holiday: {d.holiday}
                            </div>
                          )}
                          <div className="tooltip-row">
                            <span className="tooltip-label">Reported raw</span>
                            <span className="tooltip-val">{d.reported.toLocaleString()}</span>
                          </div>
                          <div className="tooltip-row">
                            <span className="tooltip-label">Cleaned / filled</span>
                            <span className="tooltip-val" style={{ color: d.imputedDay ? 'var(--kovai-orange)' : 'var(--kovai-blue)' }}>
                              {d.total.toLocaleString()}
                            </span>
                          </div>
                          {d.imputedHours > 0 && (
                            <div className="tooltip-row">
                              <span className="tooltip-label">Imputed hours</span>
                              <span className="tooltip-val">{d.imputedHours} h</span>
                            </div>
                          )}
                        </div>
                      );
                    }}
                  />
                  <Bar dataKey="displayVal" radius={[3, 3, 0, 0]} maxBarSize={14} isAnimationActive={false}>
                    {chartData.map((entry) => {
                      let fill = '#3B7FE9';
                      if (entry.imputedDay) {
                        fill = viewMode === 'after' ? '#ED7B2F' : '#000000';
                      } else if (entry.holiday) {
                        fill = '#FCA92B';
                      }
                      return <Cell key={entry.date} fill={fill} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, marginTop: 10, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span className="swatch" style={{ background: '#3B7FE9' }} /> Counted days
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span className="swatch" style={{ background: '#ED7B2F' }} /> Imputed outage days (Nov 13–18, ≥4 h filled)
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span className="swatch" style={{ background: '#FCA92B' }} /> Holidays (Columbus, Veterans, Thanksgiving)
              </span>
            </div>
          </div>

          {/* November Consequence Comparison + Imputation Rules */}
          <div className="grid-2" style={{ marginBottom: 24 }}>
            <div className="card">
              <h3 style={{ margin: '0 0 12px', fontSize: '1.05rem', color: 'var(--text-primary)' }}>
                Consequence of leaving the Nov 2026 outage as zeros
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
                <div className="card-subtle" style={{ borderLeft: '4px solid #ED7B2F' }}>
                  <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-primary)', fontWeight: 700 }}>
                    Reported (with zeros)
                  </div>
                  <div className="kpi-val num" style={{ marginTop: 4, fontSize: '1.75rem' }}>
                    {cleaning.nov2026.reportedTotal.toLocaleString()}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
                    Understated by ~21%
                  </div>
                </div>
                <div className="card-subtle" style={{ borderLeft: '4px solid #36C174' }}>
                  <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-primary)', fontWeight: 700 }}>
                    Filled (causal median)
                  </div>
                  <div className="kpi-val num" style={{ marginTop: 4, fontSize: '1.75rem' }}>
                    {cleaning.nov2026.filledTotal.toLocaleString()}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
                    +16,450 crossings recovered
                  </div>
                </div>
              </div>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                Causal trade-off: outage weekdays average <strong style={{ color: 'var(--text-primary)' }}>3,439</strong>{' '}
                bikes/day versus <strong style={{ color: 'var(--text-primary)' }}>3,095</strong> on counted
                November weekdays (<strong style={{ color: 'var(--accent-orange)' }}>+11%</strong>), because the
                4 prior donor weeks (mid-Oct to mid-Nov) were busier.
              </p>
            </div>

            <div className="card">
              <h3 style={{ margin: '0 0 12px', fontSize: '1.05rem', color: 'var(--text-primary)' }}>
                Two imputation rules — and why causal matters
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="card-subtle">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <strong style={{ fontSize: '0.92rem', color: 'var(--text-primary)' }}>1. Short gaps (≤ 3 hours)</strong>
                    <span className="badge badge-blue">4 hours</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                    <strong>Linear interpolation.</strong> Traffic changes smoothly across 1–3 hours,
                    avoiding fake zeros on DST spring-forward mornings.
                  </p>
                </div>
                <div className="card-subtle">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <strong style={{ fontSize: '0.92rem', color: 'var(--text-primary)' }}>2. Long gaps (&gt; 3 hours)</strong>
                    <span className="badge badge-orange">146 hours</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                    <strong>Median of the same weekday &amp; hour over the 4 weeks before the gap</strong>{' '}
                    (normal days only; holiday and holiday-adjacent days excluded).
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="callout callout-blue" style={{ marginBottom: 14 }}>
            <AlertTriangle size={18} className="callout-icon" style={{ color: 'var(--accent-blue)' }} />
            <div>
              <strong>Why causal imputation matters for forecasting (D10):</strong> An earlier ±4-week
              fill borrowed from <em>future</em> weeks (filling Nov 16 partly from Nov 23 and Nov 30),
              leaking future information into the backtest windows starting Nov 17 and Nov 24. Switching
              to past-only 4-week donors guarantees a leak-free backtest—even though the busier October
              donors nudge filled November weekdays 11% higher.
            </div>
          </div>

          <div className="callout callout-yellow" style={{ marginBottom: 24 }}>
            <ShieldCheck size={18} className="callout-icon" style={{ color: 'var(--text-primary)' }} />
            <div>
              <strong>Action (counter owner):</strong> Alert when a daytime hour reads zero for more
              than 3 hours in a row (the Nov 2026 outage went unnoticed for 5.5 days), and publish a
              log of sensor changes and recalibrations.
            </div>
          </div>

          {/* Expandable Missing Data Case Explorer */}
          <h3 style={{ margin: '0 0 12px', fontSize: '1.05rem', color: 'var(--text-primary)' }}>
            Inspect every data-quality case
          </h3>
          <div className="accordion">
            {MISSING_CASES.map((item) => {
              const isOpen = openCase === item.id;
              return (
                <div key={item.id} className={`accordion-item ${isOpen ? 'open' : ''}`}>
                  <button
                    className="accordion-trigger"
                    onClick={() => setOpenCase(isOpen ? '' : item.id)}
                    aria-expanded={isOpen}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-start' }}>
                      <span className={`badge ${item.badgeClass}`}>{item.badge}</span>
                      <span>{item.title}</span>
                    </div>
                    {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                  {isOpen && (
                    <div className="accordion-body">
                      <p style={{ margin: '0 0 8px' }}>
                        <strong>What happened:</strong> {item.summary}
                      </p>
                      <p style={{ margin: '0 0 8px' }}>
                        <strong>Treatment &amp; rationale:</strong> {item.why}
                      </p>
                      <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                        {item.note}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
};
