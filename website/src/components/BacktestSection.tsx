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
  LabelList,
} from 'recharts';
import { ClipboardCheck, AlertCircle, Image as ImageIcon, CheckCircle2, Info } from 'lucide-react';
import type { BacktestRow, FigureInfo } from '../types';
import { Reveal } from './Reveal';

interface BacktestSectionProps {
  backtest: {
    main8Windows: BacktestRow[];
    thanksgiving2026: BacktestRow[];
    postThanksgiving2023_25: BacktestRow[];
    perWindow: {
      kind: string;
      window: string;
      scoredDays: number;
      totalDays: number;
      models: Record<string, number>;
    }[];
    bootstrap: {
      pair: string;
      mainDiff: number;
      mainCI: number[];
      mainSig: boolean;
      postDiff: number;
      postCI: number[];
      postSig: boolean;
    }[];
  };
  onOpenFigure: (fig: FigureInfo) => void;
}

type WindowSet = 'main' | 'tg' | 'post';

const SHORT_LABEL: Record<string, string> = {
  'Seasonal naive (lag 7)': 'Seasonal Naive (Lag 7)',
  'Holiday-aware naive': 'Holiday-aware Naive',
  'ETS weekly (log)': 'ETS',
  'SARIMAX + Fourier + holidays': 'SARIMAX',
  'Gradient boosting': 'Gradient Boosting',
  'Ensemble (ETS + SARIMAX)': 'ETS + SARIMAX Ensemble',
};

// Display exact official report integer MAE values matching task2_forecast.md
const REPORT_MAE: Record<WindowSet, Record<string, number>> = {
  main: {
    'Seasonal naive (lag 7)': 685,
    'Holiday-aware naive': 704,
    'ETS weekly (log)': 498,
    'SARIMAX + Fourier + holidays': 498,
    'Gradient boosting': 520,
    'Ensemble (ETS + SARIMAX)': 443,
  },
  tg: {
    'Seasonal naive (lag 7)': 1315,
    'Holiday-aware naive': 1432,
    'ETS weekly (log)': 1139,
    'SARIMAX + Fourier + holidays': 331,
    'Gradient boosting': 363,
    'Ensemble (ETS + SARIMAX)': 731,
  },
  post: {
    'Seasonal naive (lag 7)': 648,
    'Holiday-aware naive': 504,
    'ETS weekly (log)': 326,
    'SARIMAX + Fourier + holidays': 355,
    'Gradient boosting': 468,
    'Ensemble (ETS + SARIMAX)': 336,
  },
};

export const BacktestSection: React.FC<BacktestSectionProps> = ({ backtest, onOpenFigure }) => {
  const [windowSet, setWindowSet] = useState<WindowSet>('main');
  const [selectedModel, setSelectedModel] = useState<string>('Ensemble (ETS + SARIMAX)');
  const [showWindows, setShowWindows] = useState(false);

  const sourceRows =
    windowSet === 'main'
      ? backtest.main8Windows
      : windowSet === 'tg'
        ? backtest.thanksgiving2026
        : backtest.postThanksgiving2023_25;

  const lag7Mae = REPORT_MAE[windowSet]['Seasonal naive (lag 7)'];

  const chartData = sourceRows.map((r) => {
    const displayMae = REPORT_MAE[windowSet][r.model] ?? r.mae;
    return {
      ...r,
      shortName: SHORT_LABEL[r.model] ?? r.model,
      displayMae,
      labelRight:
        r.model === 'Seasonal naive (lag 7)'
          ? `${displayMae.toLocaleString()} (baseline)`
          : `${displayMae.toLocaleString()} (${r.vsLag7Pct > 0 ? '+' : ''}${Math.round(r.vsLag7Pct)}%)`,
    };
  });

  const bestMae = Math.min(...chartData.map((d) => d.displayMae));
  const selectedRow = chartData.find((d) => d.model === selectedModel) ?? chartData[0];

  const claimTitle =
    windowSet === 'main'
      ? 'ETS cuts MAE by 27% vs lag 7; post-hoc Ensemble reaches 443 (−35%) — lower is better'
      : windowSet === 'tg'
        ? 'Inside Thanksgiving week, SARIMAX (MAE 331) cuts error by 75% vs lag 7 (1,315)'
        : 'After Thanksgiving (2023–25), ETS (326) and Ensemble (336) nearly halve lag-7 error (648)';

  const contextText =
    windowSet === 'main'
      ? '8 rolling weekly windows (Oct 6 – Nov 30, 2026; 50 scored days — 6 Nov outage days excluded). Click any bar to inspect full metrics.'
      : windowSet === 'tg'
        ? 'Thanksgiving week 2026 only (Nov 24–30; 7 scored days). Holiday-aware models dramatically outperform ETS and naive baselines.'
        : 'Supplementary backtest: week after Thanksgiving in 2023, 2024, and 2025 (21 scored days) — the exact regime of Dec 1–7, 2026.';

  const xMax = windowSet === 'tg' ? 1850 : 940;

  return (
    <section id="backtest" className="section section-alt">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <div className="section-kicker">Backtest Results &amp; Model Comparison</div>
            <h2 className="section-title">Rigorous comparison across normal, holiday, and post-Thanksgiving weeks</h2>
            <p className="section-subtitle">
              All models were re-fitted on strictly historical data at every origin. Errors are pooled
              across scored days (excluding the 6 imputed outage days).
            </p>
          </div>

          <div className="chart-card" style={{ marginBottom: 22 }}>
            <div className="chart-header">
              <div>
                <h3 className="chart-claim">{claimTitle}</h3>
                <p className="chart-context">{contextText}</p>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <div className="segmented" role="group" aria-label="Backtest window set">
                  <button className={`seg-btn ${windowSet === 'main' ? 'active' : ''}`} onClick={() => setWindowSet('main')}>
                    8 Main Windows
                  </button>
                  <button className={`seg-btn ${windowSet === 'tg' ? 'active' : ''}`} onClick={() => setWindowSet('tg')}>
                    Thanksgiving Week
                  </button>
                  <button className={`seg-btn ${windowSet === 'post' ? 'active' : ''}`} onClick={() => setWindowSet('post')}>
                    Post-Thanksgiving (2023–25)
                  </button>
                </div>
                <button
                  className="btn-ghost-sm"
                  onClick={() =>
                    onOpenFigure({
                      filename: '08_backtest_comparison.png',
                      title: 'Backtest MAE Comparison (Original Report Figure)',
                      caption:
                        'Original report chart comparing 8 Oct–Nov 2026 windows and post-Thanksgiving 2023–25. Note: Ensemble exact MAE is 442.54 bikes/day (displayed as 443 in task2_forecast.md and 442 in the static chart label).',
                    })
                  }
                >
                  <ImageIcon size={14} /> Original chart
                </button>
              </div>
            </div>

            <div className="grid-2" style={{ gap: 24, alignItems: 'center' }}>
              <div style={{ width: '100%', height: 310 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    layout="vertical"
                    margin={{ top: 6, right: 124, left: 6, bottom: 26 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--chart-grid)" />
                    <XAxis
                      type="number"
                      domain={[0, xMax]}
                      tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
                      axisLine={{ stroke: 'var(--border)' }}
                      tickLine={false}
                      label={{ value: 'MAE (bikes/day — lower is better)', position: 'insideBottom', offset: -16, fill: 'var(--text-dim)', fontSize: 11 }}
                    />
                    <YAxis
                      type="category"
                      dataKey="shortName"
                      width={158}
                      tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: 'var(--surface-hover)', opacity: 0.45 }}
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0].payload as BacktestRow & { displayMae: number; shortName: string };
                        return (
                          <div className="custom-tooltip">
                            <div className="tooltip-title">{d.shortName}</div>
                            <div className="tooltip-row">
                              <span>MAE (report rounded)</span>
                              <span className="tooltip-val">{d.displayMae.toLocaleString()} bikes/day</span>
                            </div>
                            <div className="tooltip-row">
                              <span>MAE (exact CSV)</span>
                              <span className="tooltip-val">{d.maeExact.toFixed(2)}</span>
                            </div>
                            <div className="tooltip-row">
                              <span>vs Lag-7 baseline</span>
                              <span className="tooltip-val">{d.vsLag7Pct > 0 ? '+' : ''}{d.vsLag7Pct.toFixed(1)}%</span>
                            </div>
                            <div className="tooltip-row">
                              <span>RMSE / MAPE</span>
                              <span className="tooltip-val">{d.rmse} / {d.mape}%</span>
                            </div>
                          </div>
                        );
                      }}
                    />
                    <Bar
                      dataKey="displayMae"
                      radius={[0, 6, 6, 0]}
                      barSize={24}
                      isAnimationActive={false}
                      onClick={(data) => {
                        if (data && data.model) setSelectedModel(data.model);
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      {chartData.map((entry) => {
                        const isBest = entry.displayMae === bestMae;
                        const isBase = entry.model === 'Seasonal naive (lag 7)';
                        const isSel = entry.model === selectedModel;
                        let fill = 'var(--accent-grey)';
                        if (isBest) fill = '#36C174';
                        else if (isBase) fill = '#ED7B2F';
                        else if (entry.model === 'ETS weekly (log)') fill = '#3B7FE9';
                        else if (entry.model === 'SARIMAX + Fourier + holidays') fill = '#7600CD';
                        return (
                          <Cell
                            key={entry.model}
                            fill={fill}
                            fillOpacity={isSel ? 1 : 0.72}
                            stroke={isSel ? '#000000' : 'none'}
                            strokeWidth={isSel ? 1.8 : 0}
                          />
                        );
                      })}
                      <LabelList
                        dataKey="labelRight"
                        position="right"
                        fill="var(--text-secondary)"
                        fontSize={11}
                        fontWeight={600}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Selected Model Detail Card */}
              <div className="card-subtle" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <span style={{ fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-dim)', fontWeight: 600 }}>
                    Selected Model Details
                  </span>
                  <span className="badge badge-neutral">n = {selectedRow.n} scored days</span>
                </div>
                <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {selectedRow.shortName}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
                  <div className="card" style={{ padding: '12px 14px' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>MAE (bikes/day)</div>
                    <div className="num" style={{ fontSize: '1.45rem', fontWeight: 800, color: selectedRow.displayMae === bestMae ? '#36C174' : 'var(--text-primary)' }}>
                      {selectedRow.displayMae.toLocaleString()}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>exact: {selectedRow.maeExact.toFixed(2)}</div>
                  </div>
                  <div className="card" style={{ padding: '12px 14px' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>vs Lag-7 ({lag7Mae.toLocaleString()})</div>
                    <div className="num" style={{ fontSize: '1.45rem', fontWeight: 800, color: selectedRow.vsLag7Pct < 0 ? '#36C174' : selectedRow.vsLag7Pct > 0 ? '#ED7B2F' : 'var(--text-muted)' }}>
                      {selectedRow.vsLag7Pct > 0 ? '+' : ''}{selectedRow.vsLag7Pct.toFixed(1)}%
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{selectedRow.displayMae - lag7Mae > 0 ? '+' : ''}{selectedRow.displayMae - lag7Mae} bikes/day</div>
                  </div>
                  <div className="card" style={{ padding: '12px 14px' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>RMSE / MAPE</div>
                    <div className="num" style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {selectedRow.rmse.toLocaleString()} / {selectedRow.mape}%
                    </div>
                  </div>
                  <div className="card" style={{ padding: '12px 14px' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>Bias (fc − act)</div>
                    <div className="num" style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {selectedRow.bias > 0 ? '+' : ''}{selectedRow.bias}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {selectedRow.bias > 0 ? 'Over-forecasts' : selectedRow.bias < 0 ? 'Under-forecasts' : 'Unbiased'}
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
                  Click any bar on the left chart to compare another model&apos;s metrics.
                </div>
              </div>
            </div>
          </div>

          {/* Transparent Model Selection & Holiday Insight Callouts */}
          <div className="grid-2" style={{ marginBottom: 22 }}>
            <div className="callout callout-blue">
              <Info size={19} className="callout-icon" style={{ color: 'var(--accent-blue)' }} />
              <div>
                <strong style={{ color: 'var(--text-primary)' }}>Pre-agreed Rule vs Post-Hoc Ensemble</strong>
                <br />
                ETS and SARIMAX tie on the 8 windows (497.5 vs 497.6). The <strong>pre-agreed selection rule</strong>{' '}
                picks <strong>ETS</strong> (−27% vs lag 7). The final forecast uses the{' '}
                <strong>ETS + SARIMAX average</strong> (MAE 443, −35%), which was{' '}
                <strong>selected after examining the backtest</strong>—so its score is mildly optimistic,
                and its advantage over ETS alone is <strong>NOT statistically significant</strong>.
              </div>
            </div>
            <div className="callout callout-purple">
              <CheckCircle2 size={19} className="callout-icon" style={{ color: '#7600CD' }} />
              <div>
                <strong style={{ color: 'var(--text-primary)' }}>Holiday-Week Model Routing</strong>
                <br />
                &ldquo;For holiday weeks, <strong>SARIMAX is the preferred model</strong> in this analysis.
                The ensemble is used for the non-holiday December forecast.&rdquo; During Thanksgiving week,
                SARIMAX achieved MAE <strong>331</strong> vs ETS <strong>1,139</strong> and Ensemble{' '}
                <strong>731</strong>.
              </div>
            </div>
          </div>

          {/* Paired Bootstrap Significance Table */}
          <div className="card" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
              <div>
                <h3 style={{ margin: '0 0 2px', fontSize: '1.05rem', color: 'var(--text-primary)' }}>
                  Paired Bootstrap Significance of MAE Differences (10,000 resamples)
                </h3>
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  Negative values mean Model A has lower error than Model B. Day-level resampling ignores
                  within-week correlation, so intervals are slightly optimistic.
                </p>
              </div>
              <button className="btn-ghost-sm" onClick={() => setShowWindows((v) => !v)}>
                {showWindows ? 'Hide per-window table' : 'Show all 11 windows'}
              </button>
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Comparison (A vs B)</th>
                    <th className="r">8 Windows (50 days)</th>
                    <th>95% CI · Status</th>
                    <th className="r">Post-Thanksgiving (21 days)</th>
                    <th>95% CI · Status</th>
                  </tr>
                </thead>
                <tbody>
                  {backtest.bootstrap.map((b) => (
                    <tr key={b.pair}>
                      <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{b.pair}</td>
                      <td className="r mono">{b.mainDiff > 0 ? '+' : ''}{b.mainDiff} bikes/d</td>
                      <td>
                        <span className="mono" style={{ fontSize: '0.8rem', marginRight: 8 }}>
                          [{b.mainCI[0]}, {b.mainCI[1] > 0 ? '+' : ''}{b.mainCI[1]}]
                        </span>
                        <span className={`badge ${b.mainSig ? 'badge-green' : 'badge-neutral'}`}>
                          {b.mainSig ? 'Significant' : 'Not significant'}
                        </span>
                      </td>
                      <td className="r mono">{b.postDiff > 0 ? '+' : ''}{b.postDiff} bikes/d</td>
                      <td>
                        <span className="mono" style={{ fontSize: '0.8rem', marginRight: 8 }}>
                          [{b.postCI[0]}, {b.postCI[1] > 0 ? '+' : ''}{b.postCI[1]}]
                        </span>
                        <span className={`badge ${b.postSig ? 'badge-green' : 'badge-neutral'}`}>
                          {b.postSig ? 'Significant' : 'Not significant'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {showWindows && (
              <div style={{ marginTop: 18 }}>
                <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 8 }}>
                  Per-window MAE breakdown (bikes/day, computed directly from backtest_forecasts.csv)
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Origin</th>
                        <th>Type</th>
                        <th className="r">Scored</th>
                        <th className="r">Lag 7</th>
                        <th className="r">ETS</th>
                        <th className="r">SARIMAX</th>
                        <th className="r">GB</th>
                        <th className="r">Ensemble</th>
                      </tr>
                    </thead>
                    <tbody>
                      {backtest.perWindow.map((w) => (
                        <tr key={w.window} className={w.window === '2026-11-24' ? 'row-warn' : ''}>
                          <td className="mono">{w.window}</td>
                          <td>
                            <span className={`badge ${w.kind === 'main' ? 'badge-neutral' : 'badge-blue'}`}>
                              {w.window === '2026-11-24' ? 'Thanksgiving' : w.kind === 'main' ? 'Main' : 'Post-TG'}
                            </span>
                          </td>
                          <td className="r mono">{w.scoredDays}/{w.totalDays}</td>
                          <td className="r mono">{Math.round(w.models['Seasonal naive (lag 7)'] ?? 0)}</td>
                          <td className="r mono">{Math.round(w.models['ETS weekly (log)'] ?? 0)}</td>
                          <td className="r mono">{Math.round(w.models['SARIMAX + Fourier + holidays'] ?? 0)}</td>
                          <td className="r mono">{Math.round(w.models['Gradient boosting'] ?? 0)}</td>
                          <td className="r mono" style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                            {Math.round(w.models['Ensemble (ETS + SARIMAX)'] ?? 0)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', color: 'var(--text-dim)' }}>
            <AlertCircle size={14} />
            <span>
              Precision note: Ensemble exact pooled MAE on the 8 windows is 442.54 bikes/day (reported as
              443 in <code>task2_forecast.md</code>; static PNG label shows 442).
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
