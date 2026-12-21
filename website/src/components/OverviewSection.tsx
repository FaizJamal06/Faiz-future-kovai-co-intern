import React, { useState } from 'react';
import { Database, ShieldCheck, BarChart2, Cpu, ClipboardCheck, TrendingUp, Layers } from 'lucide-react';
import { Reveal } from './Reveal';

const PIPELINE_STEPS = [
  {
    id: 'raw',
    step: '01',
    title: 'Raw Data',
    icon: Database,
    detail:
      'Committed snapshot of Seattle Open Data ("Fremont Bridge Bicycle Counter") spanning 1 Jan 2023 00:00 to 30 Nov 2026 23:00 (34,320 hours). Fixed snapshot ensures full reproducibility across runs (D1–D2).',
    output: 'data/fremont.csv · 34,320 hourly rows',
  },
  {
    id: 'clean',
    step: '02',
    title: 'Data Cleaning',
    icon: ShieldCheck,
    detail:
      'Audited DST duplicates (0 found; source already sums fall-back 1 AM), Total = East + West (0 mismatches), 15 raw missing hours, a hidden 135-hour zero outage in Nov 2026, and 1,408 statistical outliers (flagged, kept). Applied strictly causal imputation.',
    output: '150 imputed hours (0.44%) · 7 imputed days flagged',
  },
  {
    id: 'eda',
    step: '03',
    title: 'Exploratory Analysis',
    icon: BarChart2,
    detail:
      'Quantified weekday commuter peaks, July-vs-December seasonality, unequal holiday dips, pre-July 2025 West vs East sidewalk share, residual winter volatility, and uncovered the mid-2025 counter measurement shift.',
    output: '7 insights with actions + counter-change diagnostic',
  },
  {
    id: 'model',
    step: '04',
    title: 'Model Development',
    icon: Cpu,
    detail:
      'Trained 5 distinct daily models on log1p(Total) plus an ETS + SARIMAX ensemble—handling multiplicative weekly/holiday effects while avoiding lag-7 leakage around Thanksgiving. For the stretch task, switched to a 168-hour direct Gradient Boosting feature model.',
    output: '6 daily candidates · 3 hourly candidates',
  },
  {
    id: 'backtest',
    step: '05',
    title: 'Backtesting',
    icon: ClipboardCheck,
    detail:
      'Rolling-origin evaluation across 8 weekly Oct–Nov 2026 windows (50 scored days; imputed outage days excluded) plus 3 supplementary post-Thanksgiving weeks (2023–25, 21 days). Validated MAE differences with paired bootstrap resampling (10,000 draws).',
    output: 'ETS 498 · SARIMAX 498 · Ensemble 443 (lag-7: 685)',
  },
  {
    id: 'forecast',
    step: '06',
    title: 'Forecasting',
    icon: TrendingUp,
    detail:
      'Produced the official 7-day daily forecast (12,528 crossings) with empirically calibrated December 80%/95% prediction intervals, alongside the optional 168-hour shape forecast (13,376 summed crossings) with honest uncertainty caveats.',
    output: 'forecast_1_7_dec_2026.csv · hourly 168h CSV',
  },
];

export const OverviewSection: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = PIPELINE_STEPS[activeIdx];
  const Icon = current.icon;

  return (
    <section id="overview" className="section section-alt">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <div className="section-kicker">Project at a Glance</div>
            <h2 className="section-title">From raw hourly counter logs to a calibrated 7-day forecast</h2>
            <p className="section-subtitle">
              Structured as two core deliverables plus an optional hourly extension, built for full
              reproducibility and transparent model evaluation.
            </p>
          </div>

          <div className="grid-3">
            <div className="card">
              <span className="badge badge-blue" style={{ marginBottom: 12 }}>Task 1</span>
              <h3 style={{ margin: '0 0 8px', fontSize: '1.1rem', color: 'var(--text-primary)' }}>
                Exploratory Data Analysis &amp; Insights
              </h3>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                Data quality audit, causal missing-value imputation, counter-change detection, and
                seven insights with transport-team actions covering commuters, midweek peaks,
                seasonality, growth, holidays, sidewalks, and winter variability.
              </p>
            </div>

            <div className="card">
              <span className="badge badge-yellow-soft" style={{ marginBottom: 12 }}>Task 2</span>
              <h3 style={{ margin: '0 0 8px', fontSize: '1.1rem', color: 'var(--text-primary)' }}>
                Daily Time-Series Forecasting
              </h3>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                Six daily models evaluated in an 8-week rolling backtest plus 3 post-Thanksgiving
                weeks. Produces the official Dec 1–7, 2026 forecast (Total only) with 80% and 95%
                prediction intervals.
              </p>
            </div>

            <div className="card">
              <span className="badge badge-purple" style={{ marginBottom: 12 }}>Optional Stretch</span>
              <h3 style={{ margin: '0 0 8px', fontSize: '1.1rem', color: 'var(--text-primary)' }}>
                Hourly Forecasting (168 Hours)
              </h3>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                Direct gradient boosting model using hour-of-week features to capture simultaneous 24h
                and 168h seasonality, evaluated with WAPE to avoid zero-hour MAPE distortion.
              </p>
            </div>
          </div>

          <div style={{ marginTop: 32 }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4 }}>
              Interactive Project Workflow — click any stage to inspect its scope and output
            </div>
            <div className="pipeline-track" role="tablist" aria-label="Project workflow stages">
              {PIPELINE_STEPS.map((s, idx) => (
                <button
                  key={s.id}
                  role="tab"
                  aria-selected={activeIdx === idx}
                  className={`pipeline-step ${activeIdx === idx ? 'active' : ''}`}
                  onClick={() => setActiveIdx(idx)}
                >
                  <span className="step-num mono">STEP {s.step}</span>
                  <span className="step-title">{s.title}</span>
                </button>
              ))}
            </div>

            <div className="card" style={{ marginTop: 14, display: 'flex', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap', borderLeft: '4px solid #FCA92B' }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: '#FCA92B',
                  color: '#000000',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={20} />
              </div>
              <div style={{ flex: 1, minWidth: 240 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
                  <strong style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>
                    {current.step}. {current.title}
                  </strong>
                  <span className="badge badge-neutral mono">{current.output}</span>
                </div>
                <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
                  {current.detail}
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
