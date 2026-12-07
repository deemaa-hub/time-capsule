import { useEffect, useState } from 'react';
import './DateSelect.css';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const pad = (n) => String(n).padStart(2, '0');
const daysInMonth = (year, month) => new Date(year, month, 0).getDate();

function parse(value) {
  if (!value) return { y: '', m: '', d: '' };
  const [y, m, d] = value.split('-').map(Number);
  return { y: String(y), m: String(m), d: String(d) };
}

// value / onChange use "YYYY-MM-DD" (or "" while incomplete), same as <input type="date">
export default function DateSelect({ value, onChange, minDate, yearsAhead = 30 }) {
  const [minY, minM, minD] = minDate.split('-').map(Number);
  const [parts, setParts] = useState(() => parse(value));

  // sync when the parent sets a value (e.g. editing an existing capsule)
  useEffect(() => {
    if (value) setParts(parse(value));
  }, [value]);

  const handleChange = (key, val) => {
    const next = { ...parts, [key]: val };

    // never go before the earliest allowed month
    if (Number(next.y) === minY && next.m && Number(next.m) < minM) {
      next.m = String(minM);
    }
    // keep the day inside the month (e.g. 31 -> 30)
    if (next.d && next.y && next.m) {
      next.d = String(
        Math.min(Number(next.d), daysInMonth(Number(next.y), Number(next.m)))
      );
    }
    // ...and never before the earliest allowed day
    if (
      Number(next.y) === minY &&
      Number(next.m) === minM &&
      next.d &&
      Number(next.d) < minD
    ) {
      next.d = String(minD);
    }

    setParts(next);
    onChange(
      next.y && next.m && next.d
        ? `${next.y}-${pad(next.m)}-${pad(next.d)}`
        : ''
    );
  };

  const year = Number(parts.y);
  const month = Number(parts.m);
  const isMinYear = year === minY;
  const isMinMonth = isMinYear && month === minM;

  const years = Array.from({ length: yearsAhead + 1 }, (_, i) => minY + i);
  const dayCount = year && month ? daysInMonth(year, month) : 31;
  const days = Array.from({ length: dayCount }, (_, i) => i + 1);

  return (
    // dir="ltr" keeps Month / Day / Year in the same order on Arabic devices
    <div className="time-picker date-select" dir="ltr">
      <select
        className="time-picker__select date-select__month"
        value={parts.m}
        onChange={(e) => handleChange('m', e.target.value)}
        aria-label="Month"
      >
        <option value="" disabled>
          Month
        </option>
        {MONTHS.map((name, i) => (
          <option key={name} value={i + 1} disabled={isMinYear && i + 1 < minM}>
            {name}
          </option>
        ))}
      </select>

      <select
        className="time-picker__select"
        value={parts.d}
        onChange={(e) => handleChange('d', e.target.value)}
        aria-label="Day"
      >
        <option value="" disabled>
          Day
        </option>
        {days.map((day) => (
          <option key={day} value={day} disabled={isMinMonth && day < minD}>
            {day}
          </option>
        ))}
      </select>

      <select
        className="time-picker__select"
        value={parts.y}
        onChange={(e) => handleChange('y', e.target.value)}
        aria-label="Year"
      >
        <option value="" disabled>
          Year
        </option>
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
    </div>
  );
}