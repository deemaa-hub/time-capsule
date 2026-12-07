import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getCapsuleById, updateCapsule } from '../../utils/capsuleService';
import { isCapsuleEditable } from '../../utils/dateHelpers';
import { buildOpenDateTime, getOpenTimeError } from '../../utils/openTime';
import { useToast } from '../../context/ToastContext';
import { CapsuleDetailSkeleton } from '../shared/Skeleton';
import DateSelect from '../shared/DateSelect';
import './CreateCapsule.css';

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0'));

const pad = (n) => String(n).padStart(2, '0');

// earliest selectable day, in the user's LOCAL time (not UTC)
function getMinDate() {
  const soon = new Date(Date.now() + 3600000);
  return `${soon.getFullYear()}-${pad(soon.getMonth() + 1)}-${pad(soon.getDate())}`;
}

export default function EditCapsule() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [notEditable, setNotEditable] = useState(false);

  const [message, setMessage] = useState('');
  const [openDate, setOpenDate] = useState('');
  const [originalDate, setOriginalDate] = useState('');
  const [hour, setHour] = useState('12');
  const [minute, setMinute] = useState('00');
  const [period, setPeriod] = useState('PM');
  const [recipientName, setRecipientName] = useState('');
  const [isForSomeoneElse, setIsForSomeoneElse] = useState(false);
  const [image, setImage] = useState(null);
  const [imageName, setImageName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  useEffect(() => {
    getCapsuleById(id).then((capsule) => {
      if (!capsule || !isCapsuleEditable(capsule)) {
        setNotEditable(true);
        setLoading(false);
        return;
      }
      const dt = new Date(capsule.openDate);
      const dateStr = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;

      setMessage(capsule.message || '');
      setOpenDate(dateStr);
      setOriginalDate(dateStr);

      let h = dt.getHours();
      const p = h >= 12 ? 'PM' : 'AM';
      h = h % 12;
      if (h === 0) h = 12;
      setHour(String(h));
      setMinute(String(Math.round(dt.getMinutes() / 5) * 5).padStart(2, '0'));
      setPeriod(p);
      setRecipientName(capsule.recipientName || '');
      setIsForSomeoneElse(!!capsule.isForSomeoneElse);
      setImage(capsule.image || null);
      setImageName(capsule.image ? 'Current image' : '');
      setLoading(false);
    });
  }, [id]);

  // If the capsule's saved date is earlier than "now + 1h", keep it selectable
  // so the date pickers never open empty. YYYY-MM-DD strings compare correctly.
  const localMin = getMinDate();
  const minDate =
    originalDate && originalDate < localMin ? originalDate : localMin;

  // Validate date + time TOGETHER
  const openDateTime = buildOpenDateTime(openDate, hour, minute, period);
  const timeError = getOpenTimeError(openDateTime);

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

  const canSave = message.trim().length > 0 && openDate && !timeError;

  const handleSave = async (e) => {
    e.preventDefault();
    if (!canSave || isSaving) return;

    // Re-check right now: time may have passed since the form was filled in
    const dt = buildOpenDateTime(openDate, hour, minute, period);
    const error = getOpenTimeError(dt);
    if (error) {
      showToast(error);
      return;
    }

    setIsSaving(true);

    try {
      await updateCapsule(id, {
        message: message.trim(),
        openDate: dt.toISOString(),
        recipientName: isForSomeoneElse ? recipientName.trim() : null,
        isForSomeoneElse,
        image,
      });

      showToast('Capsule updated ✓');
      navigate(`/capsules/${id}`);
    } catch (err) {
      showToast('Something went wrong. Please try again.');
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="create">
        <CapsuleDetailSkeleton />
      </section>
    );
  }

  if (notEditable) {
    return (
      <section className="create">
        <div className="create__intro">
          <h1>This capsule can't be edited</h1>
          <p className="create__hint">
            The 24-hour editing window has passed, or this capsule
            doesn't exist.
          </p>
        </div>
        <button className="btn-outline" onClick={() => navigate('/capsules')}>
          Back to My Capsules
        </button>
      </section>
    );
  }

  return (
    <section className="create">
      <div className="create__intro">
        <p className="create__eyebrow">editing within the 24-hour window</p>
        <h1>Edit your capsule</h1>
        <p className="create__hint">
          Change anything you'd like — the opening date, the message,
          or the photo — before the editing window closes.
        </p>
      </div>

      <form className="create__form" onSubmit={handleSave}>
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

        <div className="edit-actions">
          <button
            type="button"
            className="btn-outline"
            onClick={() => navigate(`/capsules/${id}`)}
          >
            Cancel
          </button>
          <button type="submit" className="btn-save" disabled={!canSave || isSaving}>
            {isSaving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </section>
  );
}