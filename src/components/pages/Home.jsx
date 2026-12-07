import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { getUserCapsules } from '../../utils/capsuleService';
import {
  isCapsuleUnlocked,
  isOpeningSoon,
  getProgressRatio,
  formatDateTime,
} from '../../utils/dateHelpers';
import { getSmartCountdown } from '../../utils/smartTime';
import { getDismissedIds, dismissCapsule } from '../../utils/dismissed';
import CircularProgress from '../shared/CircularProgress';
import { SkeletonLine, SkeletonCircle } from '../shared/Skeleton';
import './Home.css';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

// Re-renders every `ms` so the countdown boxes stay live
function useNow(ms = 30000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

function splitRemaining(openDate, now) {
  const diff = Math.max(0, new Date(openDate).getTime() - now);
  const totalMinutes = Math.floor(diff / 60000);
  return {
    days: Math.floor(totalMinutes / 1440),
    hours: Math.floor((totalMinutes % 1440) / 60),
    minutes: totalMinutes % 60,
  };
}

const pad = (n) => String(n).padStart(2, '0');

export default function Home() {
  const { currentUser } = useAuth();
  const now = useNow();
  const [stats, setStats] = useState({ total: 0, sealed: 0, opened: 0 });
  const [readyCapsules, setReadyCapsules] = useState([]);
  const [soonCapsules, setSoonCapsules] = useState([]);
  const [nextCapsule, setNextCapsule] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;

    getUserCapsules(currentUser.uid).then((capsules) => {
      const opened = capsules.filter(isCapsuleUnlocked).length;
      setStats({
        total: capsules.length,
        sealed: capsules.length - opened,
        opened,
      });

      const dismissed = getDismissedIds(currentUser.uid);

      setReadyCapsules(
        capsules.filter(
          (c) => isCapsuleUnlocked(c) && !dismissed.includes(c.id)
        )
      );
      setSoonCapsules(
        capsules.filter(
          (c) => isOpeningSoon(c) && !dismissed.includes(c.id)
        )
      );

      const upcoming = capsules
        .filter((c) => !isCapsuleUnlocked(c))
        .sort((a, b) => new Date(a.openDate) - new Date(b.openDate));
      setNextCapsule(upcoming[0] || null);

      setLoading(false);
    });
  }, [currentUser]);

  const dismissGroup = (list, setter) => {
    list.forEach((c) => dismissCapsule(currentUser.uid, c.id));
    setter([]);
  };

  const firstName = currentUser.displayName?.split(' ')[0] || 'there';

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  let subtitle;
  if (stats.total === 0) {
    subtitle = 'Your archive is empty. Seal something today and let it wait.';
  } else if (stats.sealed > 0) {
    subtitle =
      stats.sealed === 1
        ? '1 capsule is waiting for its day.'
        : `${stats.sealed} capsules are waiting for their day.`;
  } else {
    subtitle = 'Everything you sealed has opened. Time to write another?';
  }

  const remaining = nextCapsule
    ? splitRemaining(nextCapsule.openDate, now)
    : null;

  return (
    <section className="home">
      <div className="home__header">
        <div className="home__heading">
          <p className="home__date">{today}</p>
          <h1 className="home__title">
            {getGreeting()},{' '}
            <span className="home__title--accent">{firstName}.</span>
          </h1>
          {!loading && <p className="home__sub">{subtitle}</p>}
        </div>

        <Link to="/create" className="home__cta">
          + New capsule
        </Link>
      </div>

      <AnimatePresence>
        {!loading && readyCapsules.length > 0 && (
          <motion.div
            key="ready-banner"
            className="home-banner home-banner--ready"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          >
            <span className="home-banner__icon">✉</span>
            <p className="home-banner__text">
              {readyCapsules.length === 1
                ? 'You have 1 capsule ready to open!'
                : `You have ${readyCapsules.length} capsules ready to open!`}
            </p>
            <Link
              to={
                readyCapsules.length === 1
                  ? `/capsules/${readyCapsules[0].id}`
                  : '/capsules'
              }
              className="home-banner__link"
            >
              View
            </Link>
            <button
              className="home-banner__dismiss"
              onClick={() => dismissGroup(readyCapsules, setReadyCapsules)}
              aria-label="Dismiss"
            >
              ✕
            </button>
          </motion.div>
        )}

        {!loading && soonCapsules.length > 0 && (
          <motion.div
            key="soon-banner"
            className="home-banner home-banner--soon"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease: 'easeOut', delay: 0.1 }}
          >
            <span className="home-banner__icon">⏳</span>
            <p className="home-banner__text">
              {soonCapsules.length === 1
                ? `A capsule opens ${getSmartCountdown(soonCapsules[0].openDate)}.`
                : `${soonCapsules.length} capsules open within the next 24 hours.`}
            </p>
            <Link
              to={
                soonCapsules.length === 1
                  ? `/capsules/${soonCapsules[0].id}`
                  : '/capsules'
              }
              className="home-banner__link"
            >
              View
            </Link>
            <button
              className="home-banner__dismiss"
              onClick={() => dismissGroup(soonCapsules, setSoonCapsules)}
              aria-label="Dismiss"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {loading && (
        <div className="up-next up-next--skeleton">
          <SkeletonCircle size={56} />
          <div className="up-next__body">
            <SkeletonLine width="25%" height="0.7rem" />
            <SkeletonLine width="45%" height="1.3rem" />
            <SkeletonLine width="55%" height="0.8rem" />
          </div>
        </div>
      )}

      {!loading && nextCapsule && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut', delay: 0.15 }}
        >
          <Link to={`/capsules/${nextCapsule.id}`} className="up-next">
            <div className="up-next__ring">
              <CircularProgress ratio={getProgressRatio(nextCapsule)} size={56} />
              <span className="up-next__lock">🔒</span>
            </div>

            <div className="up-next__body">
              <p className="up-next__label">up next</p>
              <h2 className="up-next__title">
                {nextCapsule.isForSomeoneElse && nextCapsule.recipientName
                  ? `For ${nextCapsule.recipientName}`
                  : 'For myself'}
              </h2>
              <p className="up-next__date">
                {formatDateTime(nextCapsule.openDate)}
              </p>
            </div>

            <div className="up-next__clock" aria-label="Time remaining">
              <CountBox value={pad(remaining.days)} label="days" />
              <CountBox value={pad(remaining.hours)} label="hrs" />
              <CountBox value={pad(remaining.minutes)} label="min" />
            </div>
          </Link>
        </motion.div>
      )}

      {!loading && !nextCapsule && (
        <div className="up-next up-next--empty">
          <p className="up-next__label">up next</p>
          <h2 className="up-next__title">Nothing is waiting right now</h2>
          <p className="up-next__date">
            Seal a capsule and the next one to open will show up here.
          </p>
        </div>
      )}

      {!loading && (
        <>
          <div className="home__stats">
            <StatCard label="capsules kept" value={stats.total} />
            <StatCard label="still sealed" value={stats.sealed} />
            <StatCard label="opened" value={stats.opened} />
          </div>

          {stats.total > 0 && (
            <Link to="/capsules" className="home__all">
              View all capsules →
            </Link>
          )}
        </>
      )}
    </section>
  );
}

function CountBox({ value, label }) {
  return (
    <div className="count-box">
      <span className="count-box__value">{value}</span>
      <span className="count-box__label">{label}</span>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="stat-card">
      <span className="stat-card__value">{value}</span>
      <span className="stat-card__label">{label}</span>
    </div>
  );
}