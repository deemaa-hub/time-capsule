import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import DownloadImageButton from './DownloadImageButton';
import './ZoomableImage.css';

export default function ZoomableImage({ image, alt = 'Capsule attachment' }) {
  const [open, setOpen] = useState(false);

  // lock page scroll + close on Escape while the viewer is open
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!image) return null;

  return (
    <>
      <button
        type="button"
        className="zoomable"
        onClick={() => setOpen(true)}
        aria-label="View photo full size"
      >
        <img src={image} alt={alt} className="zoomable__img" />
        <span className="zoomable__hint">View full size ⤢</span>
      </button>

      {/* Portal: the page content sits inside an animated (transformed) wrapper,
          which would otherwise trap a position:fixed overlay */}
      {open &&
        createPortal(
          <div className="zoomable-viewer" onClick={() => setOpen(false)}>
            <div
              className="zoomable-viewer__bar"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="zoomable-viewer__btn"
                onClick={() => setOpen(false)}
              >
                ← Back
              </button>
              <DownloadImageButton
                image={image}
                fileName="time-capsule-photo"
                className="zoomable-viewer__btn zoomable-viewer__btn--primary"
              >
                Download
              </DownloadImageButton>
            </div>

            <div className="zoomable-viewer__stage">
              <img
                src={image}
                alt="Full size"
                className="zoomable-viewer__img"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </div>,
          document.body
        )}
    </>
  );
}