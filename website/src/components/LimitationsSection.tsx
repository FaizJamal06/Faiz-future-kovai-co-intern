import React, { useMemo, useState } from 'react';
import { AlertTriangle, BookOpen, ChevronDown, ChevronUp, Search } from 'lucide-react';
import type { DecisionCategory } from '../types';
import { Reveal } from './Reveal';

interface LimitationsSectionProps {
  decisions: DecisionCategory[];
}

const LIMITATIONS = [
  {
    num: '01',
    title: 'No weather data available',
    impact:
      'Rain and temperature are the largest unmodeled error source. In the backtest, single non-holiday days landed 42–49% below forecast (likely weather, unconfirmed); normal winter days swing ~25%.',
  },
  {
    num: '02',
    title: 'Possible 2025 counter measurement change',
    impact:
      'West sidewalk share dropped 63% → 29% overnight on Jul 1, 2025 (Jul–Dec 2025 avg; 42% in 2026), and night share rose 4.2% → 7.1% from ~23 Oct 2025. Year-over-year growth (+22.2% in 2026) cannot be attributed purely to new bicycle riders.',
  },
  {
    num: '03',
    title: 'Limited holiday examples (~3–5 per holiday)',
    impact:
      'Only 3–5 observations exist for each holiday inside Jan 2023 – Nov 2026, so estimated holiday dip multipliers carry sampling uncertainty (e.g. one rainy holiday shifts the median).',
  },
  {
    num: '04',
    title: 'Small backtest evaluation sample',
    impact:
      'Scoring relies on 8 weekly Oct–Nov 2026 windows (50 scored days) plus 3 supplementary post-Thanksgiving weeks (21 days). Expanding to pre-2023 data would improve statistical power.',
  },
  {
    num: '05',
    title: 'Prediction intervals rely on only 21 post-Thanksgiving days',
    impact:
      'Built from 18 December days + 3 late-November days in 2023. Leave-one-window-out coverage reached 71% / 86% vs nominal 80% / 95% targets; actual winter uncertainty is likely wider.',
  },
  {
    num: '06',
    title: 'Ensemble edge over ETS is not statistically significant',
    impact:
      'The ETS + SARIMAX ensemble was chosen after reviewing backtest results (mild optimism). Its paired bootstrap 95% CI vs ETS alone is [−142, +24] on 8 windows—crossing zero.',
  },
  {
    num: '07',
    title: 'Imputed values are estimates, not observations',
    impact:
      '150 hours (0.44%) are filled—chiefly the Nov 12–18, 2026 outage. Although excluded from backtest scoring, causal median fills average 11% above counted November weekdays.',
  },
];

export const LimitationsSection: React.FC<LimitationsSectionProps> = ({ decisions }) => {
  const [showLog, setShowLog] = useState(false);
  const [selectedCat, setSelectedCat] = useState<string>('All');
  const [query, setQuery] = useState('');

  const categories = useMemo(
    () => ['All', ...decisions.map((c) => c.category)],
    [decisions]
  );

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return decisions
      .filter((c) => selectedCat === 'All' || c.category === selectedCat)
      .map((c) => ({
        ...c,
        decisions: c.decisions.filter(
          (d) =>
            !q ||
            d.id.toLowerCase().includes(q) ||
            d.title.toLowerCase().includes(q) ||
            d.summary.toLowerCase().includes(q) ||
            d.details.some((line) => line.toLowerCase().includes(q))
        ),
      }))
      .filter((c) => c.decisions.length > 0);
  }, [decisions, selectedCat, query]);

  const totalShown = filteredCategories.reduce((acc, c) => acc + c.decisions.length, 0);

  return (
    <section id="limitations" className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <div className="section-kicker">Limitations &amp; Decision Log</div>
            <h2 className="section-title">What the Data Can — and Cannot — Tell Us</h2>
            <p className="section-subtitle">
              Credible forecasting means stating where assumptions end and uncertainty begins. Every
              caveat below comes directly from the original analysis and decision log.
            </p>
          </div>

          <div className="grid-3" style={{ marginBottom: 30 }}>
            {LIMITATIONS.map((lim) => (
              <div key={lim.num} className="card-subtle">
                <div className="mono" style={{ fontSize: '0.72rem', fontWeight: 700, color: '#ED7B2F', marginBottom: 6 }}>
                  LIMITATION {lim.num}
                </div>
                <h3 style={{ margin: '0 0 6px', fontSize: '0.98rem', color: 'var(--text-primary)' }}>
                  {lim.title}
                </h3>
                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  {lim.impact}
                </p>
              </div>
            ))}
          </div>

          {/* Interactive Decision Log from decisions.md */}
          <div className="card">
            <button
              onClick={() => setShowLog((v) => !v)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                background: 'transparent',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                color: 'var(--text-primary)',
                textAlign: 'left',
              }}
              aria-expanded={showLog}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    background: '#FCA92B',
                    color: '#000000',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <BookOpen size={18} />
                </div>
                <div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                    Interactive Decision Log (D1–D41 from <code>decisions.md</code>)
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    Every cleaning, EDA, modeling, and review choice — parsed verbatim read-only.
                  </div>
                </div>
              </div>
              {showLog ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>

            {showLog && (
              <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginBottom: 16 }}>
                  <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 360 }}>
                    <Search
                      size={15}
                      style={{
                        position: 'absolute',
                        left: 12,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: 'var(--text-dim)',
                      }}
                    />
                    <input
                      type="text"
                      className="input"
                      placeholder="Filter decisions (e.g. D10, causal, SARIMAX, outage)..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      aria-label="Filter decisions"
                    />
                  </div>
                  <span className="badge badge-neutral">Showing {totalShown} of 41 decisions</span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 18 }}>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      className={`seg-btn ${selectedCat === cat ? 'active' : ''}`}
                      style={{
                        border: selectedCat === cat ? '1px solid #FCA92B' : '1px solid var(--border-strong)',
                        background: selectedCat === cat ? '#FCA92B' : 'var(--surface)',
                        color: selectedCat === cat ? '#000000' : 'var(--text-secondary)',
                      }}
                      onClick={() => setSelectedCat(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxHeight: 540, overflowY: 'auto', paddingRight: 6 }}>
                  {filteredCategories.map((cat) => (
                    <div key={cat.category}>
                      <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-primary)', marginBottom: 8, borderLeft: '3px solid #FCA92B', paddingLeft: 8 }}>
                        {cat.category}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {cat.decisions.map((d) => (
                          <div key={d.id} className="card-subtle" style={{ padding: '12px 16px' }}>
                            <div style={{ display: 'flex', gap: 10, alignItems: 'baseline', flexWrap: 'wrap', marginBottom: d.summary || d.details.length ? 4 : 0 }}>
                              <span className="badge badge-purple mono">{d.id}</span>
                              <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{d.title}</strong>
                            </div>
                            {d.summary && (
                              <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                                {d.summary}
                              </p>
                            )}
                            {d.details.length > 0 && (
                              <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: '0.83rem', color: 'var(--text-muted)' }}>
                                {d.details.map((line, i) => (
                                  <li key={i} style={{ marginBottom: 2 }}>{line}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                  {filteredCategories.length === 0 && (
                    <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.9rem' }}>
                      No decisions match &ldquo;{query}&rdquo;.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
};
