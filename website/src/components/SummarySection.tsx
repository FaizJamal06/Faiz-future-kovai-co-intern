import React from 'react';
import { ArrowUp, CheckCircle2 } from 'lucide-react';
import { Reveal } from './Reveal';

const TAKEAWAYS = [
  'Fremont Bridge carries unmistakable commuter patterns: weekdays move 1.6× weekend traffic with sharp 8 AM and 5 PM rush-hour peaks.',
  'Yearly seasonality (July 2.7× December) and unequal holiday drops (Christmas −93%, Thanksgiving −71%) require seasonal and graded holiday features.',
  'Data quality and measurement changes are first-order issues: a hidden 135-hour zero outage understated November by 21%, and a mid-2025 counter shift complicates YoY growth claims.',
  'Both ETS (MAE 498, −27%) and the post-hoc ETS + SARIMAX ensemble (MAE 443, −35%) significantly beat lag 7 (685)—while SARIMAX dominates inside holiday weeks.',
  'Forecast uncertainty must be communicated honestly: December 80%/95% intervals span ±25% / ±47% and still slightly under-cover on only 21 December days.',
  'Hourly forecasting adds valuable rush-hour detail (20.0% WAPE, peak 373 at 8 AM Wed Dec 2), while 12,528 remains the official weekly total (daily MAE 436 vs 459).',
];

export const SummarySection: React.FC = () => {
  return (
    <section id="summary" className="section section-alt" style={{ paddingBottom: 64 }}>
      <div className="container">
        <Reveal>
          <div className="section-header">
            <div className="section-kicker">Final Project Summary</div>
            <h2 className="section-title">Key takeaways from Seattle&apos;s Fremont Bridge study</h2>
          </div>

          <div className="grid-2" style={{ gap: 16, marginBottom: 36 }}>
            {TAKEAWAYS.map((t, i) => (
              <div key={i} className="card" style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '18px 20px' }}>
                <CheckCircle2 size={18} style={{ color: '#36C174', flexShrink: 0, marginTop: 3 }} />
                <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--text-secondary)' }}>{t}</p>
              </div>
            ))}
          </div>

          <div className="summary-band">
            <div
              style={{
                width: 48,
                height: 4,
                background: '#FCA92B',
                borderRadius: 2,
                margin: '0 auto 24px',
              }}
              aria-hidden="true"
            />
            <blockquote
              style={{
                margin: '0 auto',
                maxWidth: 740,
                fontSize: 'clamp(1.2rem, 2.4vw, 1.6rem)',
                fontWeight: 700,
                lineHeight: 1.42,
                color: '#FFFFFF',
                letterSpacing: '-0.02em',
              }}
            >
              &ldquo;Good forecasting is not just about predicting the next number. It is about
              understanding the data, explaining uncertainty, and making informed decisions.&rdquo;
            </blockquote>
            <div style={{ marginTop: 26, display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <a href="#hero" className="btn btn-primary">
                <ArrowUp size={16} /> Back to top
              </a>
            </div>
          </div>

          <footer
            style={{
              marginTop: 40,
              paddingTop: 22,
              borderTop: '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
              fontSize: '0.82rem',
              color: 'var(--text-muted)',
            }}
          >
            <div>
              <strong>Kovai.co Data Science Campus Drive</strong> · Source: Seattle Open Data — Fremont
              Bridge Bicycle Counter (snapshot Dec 21, 2026; window Jan 1, 2023 – Nov 30, 2026).
            </div>
            <div>
              Metrics derived read-only from existing reports, CSVs &amp; 12 original figures · Built in{' '}
              <code>/website/</code>.
            </div>
          </footer>
        </Reveal>
      </div>
    </section>
  );
};
