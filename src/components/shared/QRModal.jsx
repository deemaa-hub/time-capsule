import { useEffect, useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import './QRModal.css';

export default function QRModal({ url, onClose, title = 'Scan to open' }) {
  const wrapRef = useRef(null);

  // close on Escape
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleDownload = () => {
    const canvas = wrapRef.current?.querySelector('canvas');
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'time-capsule-qr.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="confirm-modal" onClick={onClose}>
      <div
        className="confirm-modal__card qr-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <h3>{title}</h3>
        <p>Anyone who scans this will land on the capsule page.</p>

        <div className="qr-modal__code" ref={wrapRef}>
          <QRCodeCanvas
            value={url}
            size={512}
            level="M"
            marginSize={4}
            bgColor="#ffffff"
            fgColor="#161310"
            style={{ width: 220, height: 220 }}
          />
        </div>

        <div className="confirm-modal__actions">
          <button className="qr-modal__btn" onClick={onClose}>
            Close
          </button>
          <button className="qr-modal__btn qr-modal__btn--primary" onClick={handleDownload}>
            Download PNG
          </button>
        </div>
      </div>
    </div>
  );
}