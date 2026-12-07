import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { addCapsule } from '../../utils/capsuleService';
import { buildOpenDateTime, getOpenTimeError } from '../../utils/openTime';
import { useToast } from '../../context/ToastContext';
import OccasionPicker from '../shared/OccasionPicker';
import DateSelect from '../shared/DateSelect';
import './CreateCapsule.css';

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0'));
const DEFAULT_PLACEHOLDER = "Say what you'd want to hear on that day...";

const pad = (n) => String(n).padStart(2, '0');

// earliest selectable day, in the user's LOCAL time (not UTC)
function getMinDate() {
  const soon = new Date(Date.now() + 3600000);
  return `${soon.getFullYear()}-${pad(soon.getMonth() + 1)}-${pad(soon.getDate())}`;
}

export default function CreateCapsule() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const [message, setMessage] = useState('');
  const [openDate, setOpenDate] = useState('');
  const [hour, setHour] = useState('12');
  const [minute, setMinute] = useState('00');
  const [period, setPeriod] = useState('PM');
  const [recipientName, setRecipientName] = useState('');
  const [isForSomeoneElse, setIsForSomeoneElse] = useState(false);
  const [image, setImage] = useState(null);
  const [imageName, setImageName] = useState('');
  const [isSealing, setIsSealing] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [occasion, setOccasion] = useState(null);

  const minDate = getMinDate();

  // Validate date + time TOGETHER (the date picker alone can't catch "today, 8 AM" at 10 AM)
  const openDateTime = buildOpenDateTime(openDate, hour, minute, period);
  const timeError = getOpenTimeError(openDateTime);

  // Picking an occasion only changes the textarea hint (placeholder),
  // it never touches what the user has typed. Click again to deselect.
  const handlePickOccasion = (o) => {
    if (occasion?.id === o.id) {
      setOccasion(null);
      return;
    }
    setOccasion(o);
    setIsForSomeoneElse(o.forSomeoneElse);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageName(file.name);
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result);
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImage(null);
    setImageName('');
  };

  const canSeal = message.trim().length > 0 && openDate && !timeError;

  const handleSeal = async (e) => {
    e.preventDefault();
    if (!canSeal || isSealing) return;

    // Re-check right now: time may have passed since the form was filled in
    const dt = buildOpenDateTime(openDate, hour, minute, period);
    const error = getOpenTimeError(dt);
    if (error) {
      showToast(error);
      return;
    }

    setIsSealing(true);

    try {
      await addCapsule(currentUser.uid, {
        message: message.trim(),
        openDate: dt.toISOString(),
        recipientName: isForSomeoneElse ? recipientName.trim() : null,
        isForSomeoneElse,
        image,
      });

      setTimeout(() => {
        showToast('Capsule sealed ✓');
        navigate('/capsules');
      }, 900);
    } catch (err) {
      showToast('Something went wrong. Please try again.');
      setIsSealing(false);
    }
  };

  return (
    <section className="create">
      <div className="create__intro">
        <p className="create__eyebrow">step one of one</p>
        <h1>Seal a capsule</h1>
        <p className="create__hint">
          Once sealed, you'll have 24 hours to make changes. After that,
          it stays exactly as you left it until the day it opens.
        </p>
      </div>

      <form className="create__form" onSubmit={handleSeal}>
        <OccasionPicker
          activeId={occasion?.id ?? null}
          onPick={handlePickOccasion}
        />

        <label className="field">
          <span className="field__label">Who is this for?</span>
          <div className="toggle-row">
            <button
              type="button"
              className={
                'toggle-pill' + (!isForSomeoneElse ? ' toggle-pill--active' : '')
              }
              onClick={() => setIsForSomeoneElse(false)}
            >
              Myself
            </button>
            <button
              type="button"
              className={
                'toggle-pill' + (isForSomeoneElse ? ' toggle-pill--active' : '')
              }
              onClick={() => setIsForSomeoneElse(true)}
            >
              Someone else
            </button>
          </div>
        </label>

        {isForSomeoneElse && (
          <label className="field">
            <span className="field__label">Their name</span>
            <input
              type="text"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="e.g. Layla"
              className="field__input"
            />
          </label>
        )}

        <label className="field">
          <span className="field__label">Your message</span>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={occasion?.placeholder ?? DEFAULT_PLACEHOLDER}
            className="field__textarea"
            rows={6}
          />
        </label>

        <div className="field">
          <span className="field__label">A photo (optional)</span>
          <div className="file-upload">
            <label htmlFor="capsule-image" className="file-upload__btn">
              Choose File
            </label>
            <span className="file-upload__name">
              {imageName || 'No file chosen'}
            </span>
            <input
              id="capsule-image"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="file-upload__input"
            />
          </div>

          {image && (
            <div className="file-upload__thumb-wrap">
              <img
                src={image}
                alt="Selected preview"
                className="file-upload__thumb"
                onClick={() => setIsPreviewOpen(true)}
              />
              <button
                type="button"
                className="file-upload__remove"
                onClick={handleRemoveImage}
                aria-label="Remove selected image"
              >
                ✕
              </button>
            </div>
          )}
        </div>

        {isPreviewOpen && image && (
          <div
            className="image-lightbox"
            onClick={() => setIsPreviewOpen(false)}
          >
            <button
              type="button"
              className="image-lightbox__close"
              onClick={() => setIsPreviewOpen(false)}
              aria-label="Close preview"
            >
              ← Back
            </button>
            <img
              src={image}
              alt="Full preview"
              className="image-lightbox__img"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        )}

        <div className="field">
          <span className="field__label">Open date</span>
          <DateSelect
            value={openDate}
            onChange={setOpenDate}
            minDate={minDate}
          />
        </div>

        <div className="field">
          <span className="field__label">Open time</span>
          <div className="time-picker">
            <select
              className="time-picker__select"
              value={hour}
              onChange={(e) => setHour(e.target.value)}
            >
              {HOURS.map((h) => (
                <option key={h} value={h}>
                  {String(h).padStart(2, '0')}
                </option>
              ))}
            </select>
            <span className="time-picker__colon">:</span>
            <select
              className="time-picker__select"
              value={minute}
              onChange={(e) => setMinute(e.target.value)}
            >
              {MINUTES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <select
              className="time-picker__select time-picker__period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              <option value="AM">AM</option>
              <option value="PM">PM</option>
            </select>
          </div>

          {timeError && (
            <p className="field__error" role="alert">
              {timeError}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={!canSeal}
          className="wax-seal-btn"
          aria-label="Seal this capsule"
        >
          <motion.span
            className="wax-seal-btn__stamp"
            animate={isSealing ? { scale: [1, 0.82, 1] } : {}}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
          >
            <span className="wax-seal-btn__ring" />
            {isSealing ? 'Sealing…' : 'Press to seal'}
          </motion.span>
        </button>
      </form>
    </section>
  );
}