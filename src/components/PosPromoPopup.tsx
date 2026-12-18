import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';

// Update these URLs once Purelk POS moves to a custom domain (e.g. https://pos.purelk.com/)
export const PURELK_POS_URL = 'https://purelk-pos-preview.pages.dev/';
export const PURELK_POS_DEMO_URL = 'https://purelk-pos-preview.pages.dev/demo';
export const PURELK_TIKTOK_VIDEO_URL = 'https://www.tiktok.com/@pure.lk/video/7718771773302426901';
const PURELK_PROMO_VIDEO_SRC = '/purelk-pos-promo.mp4';

export const PosPromoPopup: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Show smoothly on every fresh visit to purelk.com (no localStorage suppression)
  useEffect(() => {
    const timer = window.setTimeout(() => setOpen(true), 800);
    return () => window.clearTimeout(timer);
  }, []);

  // Close on Escape and lock background scroll while open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="pos-popup-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pos-popup-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className="pos-popup-card">
        <button
          type="button"
          className="pos-popup-close"
          onClick={() => setOpen(false)}
          aria-label="Close advertisement"
        >
          <X size={18} />
        </button>

        <div className="pos-popup-copy">
          <div className="pos-popup-eyebrow">
            <i aria-hidden="true" />
            New from PURE.LK
          </div>

          <h2 id="pos-popup-title">
            Fast billing
            <br />
            for <em>everyday shops.</em>
          </h2>

          <p className="pos-popup-desc">
            Meet <strong>Purelk POS</strong> — our 100% offline-first point of sale system with
            barcode scanning, silent 58mm &amp; 80mm thermal printing, and full shift &amp; stock
            control.
          </p>

          <div className="pos-popup-tags">
            <span>100% Offline</span>
            <span>58 &amp; 80mm Print</span>
            <span>LKR &amp; USD</span>
          </div>

          <div className="pos-popup-actions">
            <a
              href={PURELK_POS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="pos-popup-btn-primary"
              onClick={() => setOpen(false)}
            >
              Explore Purelk POS <span>↗</span>
            </a>
            <a
              href={PURELK_POS_DEMO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="pos-popup-btn-secondary"
              onClick={() => setOpen(false)}
            >
              Try Live Demo
            </a>
          </div>

          <button
            type="button"
            className="pos-popup-dismiss"
            onClick={() => setOpen(false)}
          >
            Continue to PURE.LK
          </button>
        </div>

        <div className="pos-popup-media">
          <div className="pos-popup-video-wrap">
            <video
              ref={videoRef}
              src={PURELK_PROMO_VIDEO_SRC}
              autoPlay
              muted={muted}
              loop
              playsInline
              preload="auto"
              onClick={() => {
                const v = videoRef.current;
                if (!v) return;
                if (v.paused) v.play().catch(() => {});
                else v.pause();
              }}
              aria-label="Purelk POS promotional video (click to pause or play)"
            />
            <button
              type="button"
              className="pos-popup-mute"
              onClick={(e) => {
                e.stopPropagation();
                setMuted((m) => !m);
                const v = videoRef.current;
                if (v && v.paused) v.play().catch(() => {});
              }}
              aria-label={muted ? 'Unmute video' : 'Mute video'}
              title={muted ? 'Tap for sound' : 'Mute'}
            >
              {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              <span>{muted ? 'Tap for sound' : 'Sound on'}</span>
            </button>
          </div>
          <a
            href={PURELK_TIKTOK_VIDEO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="pos-popup-tiktok-link"
          >
            Watch on TikTok <span>↗</span>
          </a>
        </div>
      </div>
    </div>
  );
};
