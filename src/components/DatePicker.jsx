import { useEffect, useRef, useState } from "react";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const pad = (n) => String(n).padStart(2, "0");
const toIso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;

function parseIso(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m: m - 1, d };
}

export function formatDateReadable(iso) {
  const p = parseIso(iso);
  if (!p) return "";
  const dt = new Date(p.y, p.m, p.d);
  return `${DAYS_SHORT[dt.getDay()]}, ${p.d} ${MONTHS_SHORT[p.m]} ${p.y}`;
}

export default function DatePicker({
  id,
  value,
  onChange,
  min,
  placeholder = "Select a date",
  ariaInvalid = false,
  ariaDescribedby,
}) {
  const now = new Date();
  const todayIso = toIso(now.getFullYear(), now.getMonth(), now.getDate());
  const parsed = parseIso(value);

  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() =>
    parsed ? { y: parsed.y, m: parsed.m } : { y: now.getFullYear(), m: now.getMonth() }
  );
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggleOpen = () => {
    if (!open) {
      const p = parseIso(value);
      setView(p ? { y: p.y, m: p.m } : { y: now.getFullYear(), m: now.getMonth() });
    }
    setOpen((o) => !o);
  };

  const shiftMonth = (delta) => {
    setView(({ y, m }) => {
      const nextM = m + delta;
      if (nextM < 0) return { y: y - 1, m: 11 };
      if (nextM > 11) return { y: y + 1, m: 0 };
      return { y, m: nextM };
    });
  };

  const firstWeekday = new Date(view.y, view.m, 1).getDay();
  const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const selectDate = (iso) => {
    onChange(iso);
    setOpen(false);
  };

  return (
    <div className="cal-wrap" ref={wrapRef}>
      <button
        type="button"
        id={id}
        className={`cal-trig ${value ? "" : "empty"}`}
        onClick={toggleOpen}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedby}
      >
        <span>{value ? formatDateReadable(value) : placeholder}</span>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      </button>

      {open && (
        <div className="cal-pop" role="dialog" aria-label="Choose date">
          <div className="cal-head">
            <button type="button" className="cal-nav" onClick={() => shiftMonth(-1)} aria-label="Previous month">‹</button>
            <strong className="cal-title">{MONTHS[view.m]} {view.y}</strong>
            <button type="button" className="cal-nav" onClick={() => shiftMonth(1)} aria-label="Next month">›</button>
          </div>
          <div className="cal-wk">
            {DAYS.map((d) => <span key={d}>{d}</span>)}
          </div>
          <div className="cal-grid">
            {cells.map((day, idx) => {
              if (!day) return <span key={`e-${idx}`} />;
              const iso = toIso(view.y, view.m, day);
              const disabled = Boolean(min && iso < min);
              const isSelected = iso === value;
              const isToday = iso === todayIso;
              return (
                <button
                  key={iso}
                  type="button"
                  disabled={disabled}
                  className={`cal-day ${isSelected ? "sel" : ""} ${isToday ? "today" : ""}`}
                  onClick={() => selectDate(iso)}
                  aria-pressed={isSelected}
                >
                  {day}
                </button>
              );
            })}
          </div>
          <div className="cal-foot">
            <button
              type="button"
              className="link"
              onClick={() => {
                setView({ y: now.getFullYear(), m: now.getMonth() });
                if (!min || todayIso >= min) selectDate(todayIso);
              }}
            >
              Today
            </button>
            {value && (
              <button type="button" className="link" onClick={() => selectDate("")}>
                Clear
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
