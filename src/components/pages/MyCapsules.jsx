import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getUserCapsules } from '../../utils/capsuleService';
import { isCapsuleUnlocked } from '../../utils/dateHelpers';
import CapsuleCard from '../shared/CapsuleCard';
import EmptyState from '../shared/EmptyState';
import { CapsuleCardSkeleton } from '../shared/Skeleton';
import './MyCapsules.css';

export default function MyCapsules() {
  const { currentUser } = useAuth();
  const [capsules, setCapsules] = useState([]);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;
    getUserCapsules(currentUser.uid).then((data) => {
      setCapsules(data);
      setLoading(false);
    });
  }, [currentUser]);

  const trimmedQuery = query.trim().toLowerCase();

  const matchesQuery = (capsule) => {
    if (!trimmedQuery) return true;

    const recipient =
      capsule.isForSomeoneElse && capsule.recipientName
        ? capsule.recipientName
        : 'myself';
    const searchable = [recipient];

    // sealed messages are never searchable, so they can't be peeked at
    if (isCapsuleUnlocked(capsule)) {
      searchable.push(capsule.message || '');
    }

    return searchable.join(' ').toLowerCase().includes(trimmedQuery);
  };

  const filtered = capsules
    .filter((c) => {
      if (filter === 'sealed') return !isCapsuleUnlocked(c);
      if (filter === 'opened') return isCapsuleUnlocked(c);
      return true;
    })
    .filter(matchesQuery)
    .sort((a, b) => new Date(a.openDate) - new Date(b.openDate));

  // no capsules at all -> "none"; otherwise the empty state follows the filter
  const emptyVariant = capsules.length === 0 ? 'none' : filter;

  const renderContent = () => {
    if (loading) {
      return (
        <div className="my-capsules__list">
          <CapsuleCardSkeleton />
          <CapsuleCardSkeleton />
          <CapsuleCardSkeleton />
        </div>
      );
    }

    if (filtered.length === 0 && trimmedQuery) {
      return (
        <div className="my-capsules__no-results">
          <p>
            No capsules match <strong>"{query.trim()}"</strong>.
          </p>
          <button
            type="button"
            className="my-capsules__no-results-btn"
            onClick={() => setQuery('')}
          >
            Clear search
          </button>
        </div>
      );
    }

    if (filtered.length === 0) {
      return (
        <EmptyState variant={emptyVariant} onSwitchFilter={setFilter} />
      );
    }

    return (
      <div className="my-capsules__list">
        {filtered.map((c) => (
          <CapsuleCard key={c.id} capsule={c} />
        ))}
      </div>
    );
  };

  return (
    <section className="my-capsules">
      <div className="my-capsules__header">
        <h1>My capsules</h1>
        <div className="filter-bar">
          {['all', 'sealed', 'opened'].map((f) => (
            <button
              key={f}
              className={
                'filter-bar__btn' + (filter === f ? ' filter-bar__btn--active' : '')
              }
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {!loading && capsules.length > 0 && (
        <div className="search-box">
          <span className="search-box__icon" aria-hidden="true">⌕</span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or opened message…"
            className="search-box__input"
            aria-label="Search capsules"
          />
          {query && (
            <button
              type="button"
              className="search-box__clear"
              onClick={() => setQuery('')}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>
      )}

      {renderContent()}
    </section>
  );
}