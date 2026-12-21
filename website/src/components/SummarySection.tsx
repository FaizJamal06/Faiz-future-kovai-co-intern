import React from 'react';
import { ArrowUp, CheckCircle2, ExternalLink } from 'lucide-react';
import { Reveal } from './Reveal';

const TAKEAWAYS = [
  'Fremont Bridge carries unmistakable commuter patterns: weekdays move 1.6× weekend traffic with sharp 8 AM and 5 PM rush-hour peaks.',
  'Yearly seasonality (July 2.7× December) and unequal holiday drops (Christmas −93%, Thanksgiving −71%) require seasonal and graded holiday features.',
  'Data quality and measurement changes are first-order issues: a hidden 135-hour zero outage understated November by 21%, and a mid-2025 counter shift complicates YoY growth claims.',
  'Both ETS (MAE 498, −27%) and the post-hoc ETS + SARIMAX ensemble (MAE 443, −35%) significantly beat lag 7 (685)—while SARIMAX dominates inside holiday weeks.',
  'Forecast uncertainty must be communicated honestly: December 80%/95% intervals span ±25% / ±47% and still slightly under-cover on only 21 post-Thanksgiving days (18 Dec + 3 late Nov 2023).',
  'Hourly forecasting adds valuable rush-hour detail (20.0% WAPE, peak 373 at 8 AM Wed Dec 2), while 12,528 remains the official weekly total (daily MAE 436 vs 459).',
];

const LINKS = [
  {
    label: 'GitHub Repo',
    href: 'https://github.com/FaizJamal06/Faiz-future-kovai-co-intern',
  },
  {
    label: 'LinkedIn',
    href: 'https://linkedin.com/in/faizjamal06',
  },
  {
    label: 'faizdev.vercel.app',
    href: 'https://faizdev.vercel.app',
  },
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
              flexDirection: 'column',
              gap: 12,
              fontSize: '0.84rem',
              color: 'var(--text-muted)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                Submission by Faiz Jamal for the Kovai.co Data Science Campus Drive
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
                {LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      color: 'var(--text-primary)',
                      fontWeight: 600,
                      textDecoration: 'none',
                      borderBottom: '2px solid #FCA92B',
                      paddingBottom: 1,
                    }}
                  >
                    {link.label} <ExternalLink size={12} />
                  </a>
                ))}
              </div>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Source: Seattle Open Data — &ldquo;Fremont Bridge - Combined Bicycle and Scooter
              Counter&rdquo; (65db-xm6k; snapshot Dec 21, 2026; analysis window Jan 1, 2023 – Nov 30,
              2026). Independent candidate submission — not an official Kovai.co webpage.
            </div>
          </footer>
        </Reveal>
      </div>
    </section>
  );
};
