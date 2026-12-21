import React, { useEffect } from 'react';
import { X, Image as ImageIcon } from 'lucide-react';
import type { FigureInfo } from '../types';

interface FigureModalProps {
  figure: FigureInfo | null;
  onClose: () => void;
}

export const FigureModal: React.FC<FigureModalProps> = ({ figure, onClose }) => {
  useEffect(() => {
    if (!figure) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [figure, onClose]);

  if (!figure) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={figure.title}
      onClick={onClose}
    >
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 16,
            marginBottom: 16,
          }}
        >
          <div>
            <span className="badge badge-neutral" style={{ marginBottom: 8 }}>
              <ImageIcon size={12} /> Original Report Figure · reports/figures/{figure.filename}
            </span>
            <h3 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--text-primary)' }}>
              {figure.title}
            </h3>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close figure viewer">
            <X size={18} />
          </button>
        </div>

        <div className="figure-frame">
          <img src={`./figures/${figure.filename}`} alt={figure.title} loading="eager" />
        </div>

        <p style={{ margin: '14px 0 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
          {figure.caption}
        </p>
      </div>
    </div>
  );
};
