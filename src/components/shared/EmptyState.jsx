import { Link } from 'react-router-dom';

const COPY = {
  none: {
    title: 'No capsules yet',
    text: 'Everything you keep here starts with a single sealed page.',
    cta: 'Seal your first capsule',
  },
  sealed: {
    title: 'Nothing is sealed right now',
    text: 'Every capsule you wrote has already opened. Seal a new one and let the wait begin again.',
    cta: 'Seal a new capsule',
    switchTo: 'opened',
    switchLabel: 'View opened capsules',
  },
  opened: {
    title: 'Nothing has opened yet',
    text: 'Your capsules are still waiting for their day. Good things take time.',
    cta: 'Seal a new capsule',
    switchTo: 'sealed',
    switchLabel: 'View sealed capsules',
  },
};

export default function EmptyState({ variant = 'none', onSwitchFilter }) {
  const copy = COPY[variant] || COPY.none;

  return (
    <div className="empty-state">
      <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
        <rect
          x="8"
          y="20"
          width="56"
          height="40"
          rx="3"
          fill="none"
          stroke="var(--parchment-dim)"
          strokeWidth="1.5"
          strokeDasharray="4 5"
        />
        <path
          d="M8 24 L36 46 L64 24"
          fill="none"
          stroke="var(--parchment-dim)"
          strokeWidth="1.5"
        />
      </svg>

      <h3>{copy.title}</h3>
      <p>{copy.text}</p>

      <div className="empty-state__actions">
        <Link to="/create" className="empty-state__cta">
          {copy.cta}
        </Link>

        {copy.switchTo && onSwitchFilter && (
          <button
            type="button"
            className="empty-state__secondary"
            onClick={() => onSwitchFilter(copy.switchTo)}
          >
            {copy.switchLabel}
          </button>
        )}
      </div>
    </div>
  );
}