import { Link } from 'react-router-dom';
import {
  isCapsuleUnlocked,
  isCapsuleEditable,
  hoursLeftToEdit,
  getProgressRatio,
  formatDate,
} from '../../utils/dateHelpers';
import { getSmartCountdown } from '../../utils/smartTime';
import CircularProgress from './CircularProgress';

export default function CapsuleCard({ capsule }) {
  const unlocked = isCapsuleUnlocked(capsule);
  const editable = !unlocked && isCapsuleEditable(capsule);
  const hoursLeft = hoursLeftToEdit(capsule);
  const ratio = getProgressRatio(capsule);

  return (
    <Link to={`/capsules/${capsule.id}`} className="capsule-card">
      <div className="capsule-card__ring">
        <CircularProgress ratio={unlocked ? 1 : ratio} size={56} />
        <span className="capsule-card__icon">{unlocked ? '✉' : '⏳'}</span>
      </div>

      <div className="capsule-card__body">
        <p className="capsule-card__title">
          {capsule.isForSomeoneElse && capsule.recipientName
            ? `For ${capsule.recipientName}`
            : 'For myself'}
        </p>
        <p className="capsule-card__date">
          {unlocked
            ? `Opened ${formatDate(capsule.openDate)}`
            : `Opens ${getSmartCountdown(capsule.openDate)}`}
        </p>
        {editable && (
          <p className="capsule-card__edit-note">
            {hoursLeft}h left to edit
          </p>
        )}
      </div>

      <span
        className={
          'capsule-card__status' +
          (unlocked ? ' capsule-card__status--open' : '')
        }
      >
        {unlocked ? 'Open' : 'Sealed'}
      </span>
    </Link>
  );
}