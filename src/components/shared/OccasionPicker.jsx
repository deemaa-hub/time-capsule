import { OCCASIONS } from '../../data/occasions';
import './OccasionPicker.css';

export default function OccasionPicker({ activeId, onPick }) {
  return (
    <div className="occasion-picker">
      <p className="occasion-picker__title">
        Start from an occasion <span>(optional)</span>
      </p>

      <div className="occasion-picker__grid">
        {OCCASIONS.map((o) => (
          <button
            key={o.id}
            type="button"
            className={
              'occasion-card' + (activeId === o.id ? ' occasion-card--active' : '')
            }
            onClick={() => onPick(o)}
          >
            <span className="occasion-card__icon" aria-hidden="true">
              {o.icon}
            </span>
            <span className="occasion-card__label">{o.label}</span>
            <span className="occasion-card__hint">{o.hint}</span>
          </button>
        ))}
      </div>
    </div>
  );
}