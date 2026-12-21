import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Cpu, AlertTriangle } from 'lucide-react';
import { Reveal } from './Reveal';

const CONCEPTS = [
  {
    title: 'Weekly Seasonality (m = 7)',
    text: 'Captures the 1.6× gap between weekday commutes and weekend rides. Modeled directly via additive weekly states (ETS), seasonal differencing (SARIMAX), and day-of-week features (Gradient Boosting).',
  },
  {
    title: 'Yearly Fourier Terms',
    text: 'Smooth sine/cosine harmonics represent the 2.7× July-to-December seasonal cycle without creating 12 arbitrary step jumps between calendar months.',
  },
  {
    title: 'Graded Holiday Flags + tg_week',
    text: 'Splits holidays into major (≥30% dip, e.g. Christmas, Thanksgiving, Black Friday) and minor (<30%), plus a Thanksgiving-week flag for Mon–Tue dips and post-holiday weekend effects (D22).',
  },
  {
    title: 'Holiday-Adjusted Lag Features',
    text: 'When last week’s day was a holiday or Thanksgiving week, features step back another week (lag 14, 21…). All features are ≥7 days old for leak-free direct 7-day prediction (D23–D24).',
  },
  {
    title: 'Why log1p(Counts)?',
    text: 'Weekday and holiday dips scale multiplicatively (e.g. −71% of traffic, not −2,000 bikes). Modeling on log counts keeps forecasts positive and back-transforms near the median (optimal for MAE).',
  },
  {
    title: 'The Thanksgiving Lag-7 Trap',
    text: 'Because Thanksgiving falls on Thu Nov 26, a naive lag-7 model copies 765 crossings directly onto Thu Dec 3 and Black Friday’s 1,047 onto Fri Dec 4—roughly half a normal December weekday.',
  },
];

const MODELS = [
  {
    id: 'lag7',
    name: 'Seasonal Naive (Lag 7)',
    tag: 'Required Baseline',
    tagClass: 'badge-orange',
    how: 'Predicts each day directly as the exact count observed 7 days earlier (same weekday last week).',
    patterns: 'Implicitly tracks recent level and day-of-week pattern.',
    strengths: 'Zero parameters, transparent benchmark, easy to explain to stakeholders.',
    limitations: 'Copies holidays and outages forward. Fails catastrophically on Dec 3 (copies Thanksgiving 765) and drifts upward when autumn traffic falls.',
  },
  {
    id: 'holnaive',
    name: 'Holiday-Aware Naive',
    tag: 'Heuristic Baseline',
    tagClass: 'badge-neutral',
    how: 'Uses lag 7, but steps back another week (lag 14, 21…) if that day was a holiday or inside Thanksgiving week (Mon–Sun).',
    patterns: 'Basic weekday effect with holiday-skip protection.',
    strengths: 'Prevents copying Thanksgiving Thursday straight into December.',
    limitations: 'Stepping back 2–3 weeks fetches a staler, busier autumn level—slightly worsening overall 8-window MAE (+3% vs plain lag 7).',
  },
  {
    id: 'ets',
    name: 'ETS (Holt-Winters, log)',
    tag: 'Pre-agreed Rule Winner',
    tagClass: 'badge-blue',
    how: 'Exponential smoothing on log1p(Total) with adaptive level and additive weekly seasonality, no trend, and no holiday regressors.',
    patterns: 'Smoothly adapting recent level + multiplicative weekly shape (via log scale).',
    strengths: 'Simple, robust, tied for lowest individual 8-window MAE (497.5) and best post-Thanksgiving 2023–25 MAE (326).',
    limitations: 'No holiday input—treats Thanksgiving week as normal, producing high error inside holiday weeks (MAE 1,139).',
  },
  {
    id: 'sarimax',
    name: 'SARIMAX (1,0,2)(0,1,1)₇',
    tag: 'Best for Holiday Weeks',
    tagClass: 'badge-purple',
    how: 'Seasonal ARIMA on log1p(Total) with yearly Fourier harmonics and exogenous flags for major/minor holidays and Thanksgiving week. Order selected by AIC on pre-backtest data.',
    patterns: 'Weekly autocorrelation, slow level drift (e.g. 2026 growth), smooth yearly curve, and unequal holiday shocks.',
    strengths: 'Crushes holiday-week error (Thanksgiving week MAE 331 vs lag-7’s 1,315). Ties ETS on 8-window MAE (497.6) with lower RMSE (597 vs 721).',
    limitations: 'Slightly negative bias (−248 bikes/day on 8 windows); 8-window bootstrap CI vs lag 7 narrowly crosses zero [−394, +17].',
  },
  {
    id: 'gb',
    name: 'Gradient Boosting',
    tag: 'Tree Feature Model',
    tagClass: 'badge-neutral',
    how: 'Fixed-hyperparameter boosted trees (300 trees, lr 0.05, 15 leaves, ≥20 samples/leaf) on day-of-week, Fourier terms, holiday flags, holiday-adjusted lags 7/14, and 28-day mean lagged 7 days.',
    patterns: 'Non-linear interactions across calendar, holiday, and recent-level features without tuning on backtest windows.',
    strengths: 'Strong during Thanksgiving week (MAE 363). Direct 7-day prediction with zero leakage.',
    limitations: 'Higher 8-window MAE (520) and higher post-Thanksgiving MAE (468) than ETS/SARIMAX; December daily level ran higher (2,180/day).',
  },
  {
    id: 'ens',
    name: 'ETS + SARIMAX Ensemble',
    tag: 'Official Dec 1–7 Forecast',
    tagClass: 'badge-yellow',
    how: 'Simple 50/50 average of the ETS and SARIMAX forecasts—balancing ETS’s positive bias (+361) against SARIMAX’s negative bias (−248).',
    patterns: 'Combines adaptive level smoothing with Fourier seasonality and holiday-aware exogenous adjustment.',
    strengths: 'Lowest 8-window MAE (443, −35% vs lag 7), lowest RMSE (562), and near-zero bias (+56 bikes/day).',
    limitations: 'Chosen after seeing the backtest (mildly optimistic error), edge over ETS alone is NOT statistically significant, and weaker than SARIMAX inside holiday weeks (731 vs 331).',
  },
];

export const MethodologySection: React.FC = () => {
  const [openModel, setOpenModel] = useState<string>('ens');

  return (
    <section id="methodology" className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <div className="section-kicker">Forecasting Methodology</div>
            <h2 className="section-title">
              Six models on log-transformed daily totals — built for leak-free evaluation
            </h2>
            <p className="section-subtitle">
              The daily forecast models the combined <strong>Total</strong> column only (post-cleaning),
              trained on data through <strong>November 30, 2026</strong> to predict{' '}
              <strong>December 1–7, 2026</strong>.
            </p>
          </div>

          <div className="grid-3" style={{ marginBottom: 28 }}>
            {CONCEPTS.map((c) => (
              <div key={c.title} className="card-subtle">
                <h3 style={{ margin: '0 0 6px', fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                  {c.title}
                </h3>
                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  {c.text}
                </p>
              </div>
            ))}
          </div>

          <div className="callout callout-orange" style={{ marginBottom: 24 }}>
            <AlertTriangle size={18} className="callout-icon" style={{ color: 'var(--accent-orange)' }} />
            <div>
              <strong>Minor look-ahead transparency note (D22):</strong> The major/minor holiday cutoff
              (median dip ≥ 30%) was measured across 2023–2026 data, which slightly overlaps the 2026
              backtest. However, Thanksgiving, Black Friday, and Christmas exceed 30% in any single
              year, so practical impact is negligible.
            </div>
          </div>

          <h3 style={{ margin: '0 0 12px', fontSize: '1.05rem', color: 'var(--text-primary)' }}>
            Explore each forecasting model
          </h3>
          <div className="accordion">
            {MODELS.map((m) => {
              const isOpen = openModel === m.id;
              return (
                <div key={m.id} className={`accordion-item ${isOpen ? 'open' : ''}`}>
                  <button
                    className="accordion-trigger"
                    onClick={() => setOpenModel(isOpen ? '' : m.id)}
                    aria-expanded={isOpen}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <span>{m.name}</span>
                      <span className={`badge ${m.tagClass}`}>{m.tag}</span>
                    </div>
                    {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                  {isOpen && (
                    <div className="accordion-body">
                      <div className="grid-2" style={{ gap: 16 }}>
                        <div>
                          <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-dim)', fontWeight: 600, marginBottom: 4 }}>
                            How it works
                          </div>
                          <p style={{ margin: '0 0 12px', fontSize: '0.9rem' }}>{m.how}</p>
                          <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-dim)', fontWeight: 600, marginBottom: 4 }}>
                            Patterns captured
                          </div>
                          <p style={{ margin: 0, fontSize: '0.9rem' }}>{m.patterns}</p>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#36C174', fontWeight: 700, marginBottom: 4 }}>
                            Strengths
                          </div>
                          <p style={{ margin: '0 0 12px', fontSize: '0.9rem' }}>{m.strengths}</p>
                          <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#ED7B2F', fontWeight: 700, marginBottom: 4 }}>
                            Limitations
                          </div>
                          <p style={{ margin: 0, fontSize: '0.9rem' }}>{m.limitations}</p>
                        </div>
                      </div>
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
