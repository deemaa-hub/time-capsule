import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  getCapsuleById,
  deleteCapsule,
  buildSimpleShareUrl,
} from '../../utils/capsuleService';
import {
  isCapsuleUnlocked,
  isCapsuleEditable,
  hoursLeftToEdit,
  getTimeRemaining,
  getProgressRatio,
  formatDate,
  formatDateTime,
} from '../../utils/dateHelpers';
import { useToast } from '../../context/ToastContext';
import CircularProgress from '../shared/CircularProgress';
import CapsuleOpenAnimation from '../shared/CapsuleOpenAnimation';
import QRModal from '../shared/QRModal';
import DownloadImageButton from '../shared/DownloadImageButton';
import ZoomableImage from '../shared/ZoomableImage';
import { CapsuleDetailSkeleton } from '../shared/Skeleton';
import './CapsuleDetail.css';

export default function CapsuleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [capsule, setCapsule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [remaining, setRemaining] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [revealContent, setRevealContent] = useState(false);
  const [showQR, setShowQR] = useState(false);

  useEffect(() => {
    getCapsuleById(id).then((data) => {
      setCapsule(data);
      setLoading(false);
    });
  }, [id]);

  useEffect(() => {
    if (!capsule) return;
    setRemaining(getTimeRemaining(capsule.openDate));
    const interval = setInterval(() => {
      setRemaining(getTimeRemaining(capsule.openDate));
    }, 1000);
    return () => clearInterval(interval);
  }, [capsule]);

  if (loading) {
    return (
      <section className="capsule-detail">
        <CapsuleDetailSkeleton />
      </section>
    );
  }

  if (!capsule) {
    return (
      <section className="capsule-detail">
        <p>This capsule couldn't be found.</p>
      </section>
    );
  }

  const unlocked = isCapsuleUnlocked(capsule);
  const editable = !unlocked && isCapsuleEditable(capsule);
  const hoursLeft = hoursLeftToEdit(capsule);

  const handleShare = async () => {
    const url = buildSimpleShareUrl(capsule.id);
    await navigator.clipboard.writeText(url);
    showToast('Share link copied ✓');
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    await deleteCapsule(capsule.id);
    showToast('Capsule deleted');
    navigate('/capsules');
  };

  if (!unlocked) {
    return (
      <section className="capsule-detail capsule-detail--locked">
        <div className="capsule-detail__seal-icon">
          <CircularProgress ratio={getProgressRatio(capsule)} size={120} />
          <span className="capsule-detail__lock">🔒</span>
        </div>

        <h1>Still sealed</h1>
        <p className="capsule-detail__subtitle">
          Opens on {formatDateTime(capsule.openDate)}
        </p>

        {remaining && (
          <div className="countdown">
            <CountdownBox value={remaining.days} label="days" />
            <CountdownBox value={remaining.hours} label="hrs" />
            <CountdownBox value={remaining.minutes} label="min" />
            <CountdownBox value={remaining.seconds} label="sec" />
          </div>
        )}

        {editable && (
          <p className="capsule-detail__edit-note">
            ⏳ You have {hoursLeft}h left to edit or delete this capsule.
          </p>
        )}

        <div className="capsule-detail__actions">
          <button className="btn-outline" onClick={handleShare}>
            Copy share link
          </button>
          <button className="btn-outline" onClick={() => setShowQR(true)}>
            QR code
          </button>
          {editable && (
            <>
              <button
                className="btn-outline"
                onClick={() => navigate(`/capsules/${capsule.id}/edit`)}
              >
                Edit
              </button>
              <button
                className="btn-outline btn-outline--danger"
                onClick={() => setShowDeleteConfirm(true)}
              >
                Delete
              </button>
            </>
          )}
        </div>

        {showQR && (
          <QRModal
            url={buildSimpleShareUrl(capsule.id)}
            onClose={() => setShowQR(false)}
          />
        )}

        {showDeleteConfirm && (
          <div
            className="confirm-modal"
            onClick={() => !isDeleting && setShowDeleteConfirm(false)}
          >
            <div
              className="confirm-modal__card"
              onClick={(e) => e.stopPropagation()}
            >
              <h3>Delete this capsule?</h3>
              <p>
                This can't be undone. Your sealed message will be gone
                for good.
              </p>
              <div className="confirm-modal__actions">
                <button
                  className="btn-outline"
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={isDeleting}
                >
                  Cancel
                </button>
                <button
                  className="btn-outline btn-outline--danger"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? 'Deleting…' : 'Yes, delete it'}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="capsule-detail capsule-detail--unlocked">
      {!revealContent && (
        <CapsuleOpenAnimation onComplete={() => setRevealContent(true)} />
      )}

      {revealContent && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="capsule-detail__eyebrow">
            {capsule.isForSomeoneElse && capsule.recipientName
              ? `For ${capsule.recipientName}`
              : 'For you'}
          </p>
          <h1>It's time.</h1>

          {capsule.image && <ZoomableImage image={capsule.image} />}

          <p className="capsule-detail__message">{capsule.message}</p>

          <p className="capsule-detail__meta">
            Written on {formatDate(capsule.createdAt)}
          </p>

          <div className="capsule-detail__actions">
            <button className="btn-outline" onClick={handleShare}>
              Copy share link
            </button>
            <button className="btn-outline" onClick={() => setShowQR(true)}>
              QR code
            </button>
            {capsule.image && (
              <DownloadImageButton
                image={capsule.image}
                fileName="time-capsule-photo"
                className="btn-outline"
              />
            )}
            <button
              className="btn-outline"
              onClick={() => navigate('/create')}
            >
              Seal another capsule
            </button>
            <button
              className="btn-outline btn-outline--danger"
              onClick={() => setShowDeleteConfirm(true)}
            >
              Delete
            </button>
          </div>

          {showQR && (
            <QRModal
              url={buildSimpleShareUrl(capsule.id)}
              onClose={() => setShowQR(false)}
            />
          )}

          {showDeleteConfirm && (
            <div
              className="confirm-modal"
              onClick={() => !isDeleting && setShowDeleteConfirm(false)}
            >
              <div
                className="confirm-modal__card"
                onClick={(e) => e.stopPropagation()}
              >
                <h3>Delete this capsule?</h3>
                <p>
                  This can't be undone. The message and photo will be
                  gone for good.
                </p>
                <div className="confirm-modal__actions">
                  <button
                    className="btn-outline"
                    onClick={() => setShowDeleteConfirm(false)}
                    disabled={isDeleting}
                  >
                    Cancel
                  </button>
                  <button
                    className="btn-outline btn-outline--danger"
                    onClick={handleConfirmDelete}
                    disabled={isDeleting}
                  >
                    {isDeleting ? 'Deleting…' : 'Yes, delete it'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </section>
  );
}

function CountdownBox({ value, label }) {
  return (
    <div className="countdown__box">
      <span className="countdown__value">
        {String(value).padStart(2, '0')}
      </span>
      <span className="countdown__label">{label}</span>
    </div>
  );
}