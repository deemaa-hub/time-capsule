import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getCapsuleById } from '../../utils/capsuleService';
import {
  isCapsuleUnlocked,
  getTimeRemaining,
  getProgressRatio,
  formatDateTime,
  formatDate,
} from '../../utils/dateHelpers';
import CircularProgress from '../shared/CircularProgress';
import './CapsuleDetail.css';
import ZoomableImage from '../shared/ZoomableImage';

export default function SharedView() {
  const { id } = useParams();
  const [capsule, setCapsule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [remaining, setRemaining] = useState(null);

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
        <p>Loading capsule…</p>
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

        <p className="capsule-detail__meta">
          Someone shared this capsule with you. Come back when it's time.
        </p>
      </section>
    );
  }

  return (
    <section className="capsule-detail capsule-detail--unlocked">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <p className="capsule-detail__eyebrow">
          {capsule.isForSomeoneElse && capsule.recipientName
            ? `For ${capsule.recipientName}`
            : 'A shared capsule'}
        </p>
        <h1>It's time.</h1>

        {capsule.image && (
          <ZoomableImage image={capsule.image} />
        )}

        <p className="capsule-detail__message">{capsule.message}</p>

        <p className="capsule-detail__meta">
          Written on {formatDate(capsule.createdAt)}
        </p>

        <Link to="/" className="btn-outline">
          Visit Time Capsule
        </Link>
      </motion.div>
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