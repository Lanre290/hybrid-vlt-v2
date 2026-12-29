import { useEffect, useRef, useState } from "react";
import { services } from "../data/services.js";
import { siteConfig, isWhatsAppReady, isEmailReady, waLink } from "../data/siteConfig.js";
import DatePicker, { formatDateReadable } from "./DatePicker.jsx";

const STEPS = ["Details", "Needs", "Shoot", "Direction", "Deliverables", "Review"];
const DELIVERABLES = ["Edited photographs", "Cinematic reels", "Brand or promotional videos", "Event highlight film", "Social media content", "Other deliverables", "Not sure yet, let's discuss"];
// Edit these ranges to match your pricing.
const BUDGETS = ["Under ₦100,000", "₦100,000 – ₦250,000", "₦250,000 – ₦500,000", "₦500,000 – ₦1,000,000", "Above ₦1,000,000", "Not sure yet, let's discuss"];

// 30-minute time slots from 00:00 to 23:30
const TIME_SLOTS = Array.from({ length: 48 }, (_, i) => {
  const h = Math.floor(i / 2);
  const m = i % 2 === 0 ? "00" : "30";
  const value = `${String(h).padStart(2, "0")}:${m}`;
  const suffix = h < 12 ? "AM" : "PM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return { value, label: `${h12}:${m} ${suffix}` };
});

function formatTime(hhmm) {
  if (!hhmm) return "";
  return TIME_SLOTS.find((t) => t.value === hhmm)?.label || hhmm;
}

function calcCoverage(startTime, stopTime) {
  if (!startTime || !stopTime) return { mins: 0, label: "", valid: true };
  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = stopTime.split(":").map(Number);
  const diff = (eh * 60 + em) - (sh * 60 + sm);
  if (diff <= 0) return { mins: diff, label: "", valid: false };
  const hrs = Math.floor(diff / 60);
  const rem = diff % 60;
  let label = "";
  if (hrs > 0 && rem > 0) label = `${hrs} ${hrs === 1 ? "hr" : "hrs"} ${rem} mins`;
  else if (hrs > 0) label = `${hrs} ${hrs === 1 ? "hour" : "hours"}`;
  else label = `${rem} mins`;
  return { mins: diff, label, valid: true };
}

const initial = {
  name: "", email: "", phone: "", brand: "", instagram: "",
  services: [], projectDesc: "",
  date: "", altDate: "", startTime: "", stopTime: "", location: "", locConfirmed: "", people: "", setting: "",
  subjects: "", modelDetails: "", outfits: "", styling: "",
  goal: "", concept: "", mood: "", refs: "", details: "", shots: "",
  deliverables: [], qty: "", format: "", timeline: "", budget: "", extra: "", ack: false,
};

const svcName = (id) => (id === "other" ? "Other / Custom Project" : services.find((s) => s.id === id)?.name || id);
const showModel = (f) => f.services.some((id) => id === "portrait" || id === "editorial");
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };

// One source of truth for the review screen, WhatsApp message, and Brevo email.
function summary(f) {
  const cov = calcCoverage(f.startTime, f.stopTime);
  const timeRange = f.startTime && f.stopTime ? `${formatTime(f.startTime)} – ${formatTime(f.stopTime)}` : "";
  return [
    { title: "Your details", outTitle: "Client's details", step: 0, rows: [["Name", f.name], ["Email", f.email], ["WhatsApp / phone", f.phone], ["Brand / company", f.brand], ["Instagram", f.instagram]] },
    { title: "What you need", outTitle: "Project needs", step: 1, rows: [["Services", f.services.map(svcName).join(", ")], ["Project description", f.projectDesc]] },
    { title: "Shoot details", outTitle: "Shoot details", step: 2, rows: [
      ["Preferred date", formatDateReadable(f.date)],
      ["Alternative date", formatDateReadable(f.altDate)],
      ["Shoot time", timeRange],
      ["Estimated coverage", cov.valid ? cov.label : ""],
      ["Location / venue", f.location],
      ["Location confirmed", f.locConfirmed],
      ["People involved", f.people],
      ["Indoor / outdoor", f.setting],
      ...(showModel(f) ? [["Number of models / subjects", f.subjects], ["Model details", f.modelDetails], ["Outfits planned", f.outfits], ["Clothing pieces and styling", f.styling]] : []),
    ] },
    { title: "Creative direction", outTitle: "Creative direction", step: 3, rows: [["Goal of the shoot", f.goal], ["Concept / story", f.concept], ["Mood / aesthetic", f.mood], ["References / links", f.refs], ["Colours, locations, props, styling", f.details], ["Specific shots or moments", f.shots]] },
    { title: "Deliverables and budget", outTitle: "Deliverables and budget", step: 4, rows: [["Deliverables", f.deliverables.join(", ")], ["Expected number of photos / videos", f.qty], ["Video format / platform", f.format], ["Delivery timeline", f.timeline], ["Budget (NGN)", f.budget], ["Additional requirements", f.extra]] },
  ];
}

function buildMessage(f) {
  const out = ["*HYBRID.VLT: BOOKING ENQUIRY*", "(Enquiry only. Dates are subject to availability and confirmation.)"];
  summary(f).forEach((s) => {
    const rows = s.rows.filter(([, v]) => v);
    if (rows.length) { out.push("", `*${(s.outTitle || s.title).toUpperCase()}*`); rows.forEach(([l, v]) => out.push(`${l}: ${v}`)); }
  });
  return out.join("\n");
}

function validate(s, f) {
  const e = {};
  const need = (k, m) => { if (!String(f[k]).trim()) e[k] = m; };
  if (s === 0) {
    need("name", "Please enter your full name.");
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = "Enter a valid email address.";
    if (f.phone.replace(/\D/g, "").length < 7) e.phone = "Enter a valid WhatsApp or phone number.";
  }
  if (s === 1) {
    if (!f.services.length) e.services = "Choose at least one service.";
    if (f.services.includes("other")) need("projectDesc", "Tell us a little about your custom project.");
  }
  if (s === 2) {
    need("date", "Choose a preferred date.");
    if (f.date && f.date < today()) e.date = "Choose today or a future date.";
    need("startTime", "Choose a start time.");
    need("stopTime", "Choose a stop time.");
    if (f.startTime && f.stopTime && !calcCoverage(f.startTime, f.stopTime).valid) {
      e.stopTime = "Stop time must be after start time.";
    }
    need("location", "Add a location or venue (or write 'To be decided').");
    need("locConfirmed", "Please choose an option.");
    need("setting", "Please choose an option.");
  }
  if (s === 3) need("goal", "Tell us the goal of this shoot.");
  if (s === 4) {
    if (!f.deliverables.length) e.deliverables = "Choose at least one option.";
    need("budget", "Choose a budget range.");
  }
  if (s === 5 && !f.ack) e.ack = "Please tick this box to continue.";
  return e;
}

export default function BookingForm({ preset }) {
  const [f, setF] = useState(initial);
  const [step, setStep] = useState(0);
  const [err, setErr] = useState({});
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [emailState, setEmailState] = useState({ status: "idle", error: "" });
  const [msg, setMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const top = useRef(null);

  // A "Book This Service" button elsewhere on the page preselects that service here.
  useEffect(() => {
    if (!preset) return;
    setF((p) => (p.services.includes(preset.id) ? p : { ...p, services: [...p.services, preset.id] }));
    setErr({});
    setSent(false);
  }, [preset]);

  const go = (n) => { setStep(n); setErr({}); top.current?.scrollIntoView({ block: "start" }); };
  const next = () => { const e = validate(step, f); setErr(e); if (!Object.keys(e).length) go(step + 1); };
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const toggle = (k, v) => setF((p) => ({ ...p, [k]: p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v] }));

  const bind = (k) => ({ id: k, value: f[k], onChange: (e) => set(k, e.target.value), "aria-invalid": !!err[k], "aria-describedby": err[k] ? `${k}-e` : undefined });
  const field = (k, label, input, optional) => (
    <div className="fld" key={k}>
      <label htmlFor={k}>{label}{optional && <small> (optional)</small>}</label>
      {input}
      {err[k] && <p className="err" id={`${k}-e`} role="alert">{err[k]}</p>}
    </div>
  );
  const inp = (k, type = "text", extra = {}) => <input type={type} {...bind(k)} {...extra} />;
  const area = (k, rows = 3, ph = "") => <textarea rows={rows} placeholder={ph} {...bind(k)} />;
  const chip = (key, label, on, onChange, type = "checkbox", name) => (
    <label key={key} className={`opt ${on ? "on" : ""}`}>
      <input type={type} name={name} checked={on} onChange={onChange} /><span>{label}</span>
    </label>
  );
  const radios = (k, label, opts) => (
    <fieldset className="fld" key={k}>
      <legend>{label}</legend>
      <div className="opts inline">{opts.map((o) => chip(o, o, f[k] === o, () => set(k, o), "radio", k))}</div>
      {err[k] && <p className="err" role="alert">{err[k]}</p>}
    </fieldset>
  );

  const sendViaBrevo = async (sections, messageText) => {
    setSending(true);
    setEmailState({ status: "sending", error: "" });
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client: { name: f.name, email: f.email, phone: f.phone },
          preferredDate: formatDateReadable(f.date) || f.date,
          sections: sections.map(({ title, outTitle, rows }) => ({ title: outTitle || title, rows: rows.filter(([, v]) => v) })),
          message: messageText,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setEmailState({ status: "error", error: data.error || "Email delivery is not configured yet." });
      } else {
        setEmailState({ status: "sent", error: "" });
      }
    } catch {
      setEmailState({ status: "error", error: "Network error while sending email. You can still send via WhatsApp or email app." });
    } finally {
      setSending(false);
    }
  };

  const submit = async () => {
    for (let s = 0; s < 5; s++) {
      const e = validate(s, f);
      if (Object.keys(e).length) { go(s); setErr(e); return; }
    }
    const e = validate(5, f);
    setErr(e);
    if (Object.keys(e).length) return;
    const sections = summary(f);
    const m = buildMessage(f);
    setMsg(m);
    await sendViaBrevo(sections, m);
    setSent(true);
    top.current?.scrollIntoView({ block: "start" });
  };

  const copy = async () => { try { await navigator.clipboard.writeText(msg); setCopied(true); } catch { setCopied(false); } };
  const mailHref = `mailto:${siteConfig.email}?subject=${encodeURIComponent("Booking enquiry: HYBRID.VLT")}&body=${encodeURIComponent(msg)}`;

  const photo = services.filter((s) => s.group === "photography");
  const video = services.filter((s) => s.group === "videography");
  const svcChip = (s) => chip(s.id, s.name, f.services.includes(s.id), () => toggle("services", s.id));
  const cov = calcCoverage(f.startTime, f.stopTime);

  const panes = [
    <>
      {field("name", "Full name", inp("name", "text", { autoComplete: "name" }))}
      {field("email", "Email address", inp("email", "email", { autoComplete: "email" }))}
      {field("phone", "WhatsApp or phone number", inp("phone", "tel", { autoComplete: "tel", placeholder: "+234 …" }))}
      {field("brand", "Brand or company name", inp("brand"), true)}
      {field("instagram", "Instagram handle", inp("instagram", "text", { placeholder: "@yourhandle" }), true)}
    </>,
    <>
      <fieldset className="fld">
        <legend>Choose one or more services</legend>
        <p className="grp">Photography</p><div className="opts">{photo.map(svcChip)}</div>
        <p className="grp">Videography</p><div className="opts">{video.map(svcChip)}</div>
        <p className="grp">Something else</p>
        <div className="opts">{chip("other", "Other / Custom Project", f.services.includes("other"), () => toggle("services", "other"))}</div>
        {err.services && <p className="err" role="alert">{err.services}</p>}
      </fieldset>
      {field("projectDesc", "Short description of the project", area("projectDesc", 4), !f.services.includes("other"))}
    </>,
    <>
      <div className="two">
        {field(
          "date",
          "Preferred shoot date",
          <DatePicker
            id="date"
            value={f.date}
            onChange={(val) => set("date", val)}
            min={today()}
            placeholder="Pick a date"
            ariaInvalid={!!err.date}
            ariaDescribedby={err.date ? "date-e" : undefined}
          />
        )}
        {field(
          "altDate",
          "Alternative date",
          <DatePicker
            id="altDate"
            value={f.altDate}
            onChange={(val) => set("altDate", val)}
            min={today()}
            placeholder="Pick an alternative date"
            ariaInvalid={!!err.altDate}
            ariaDescribedby={err.altDate ? "altDate-e" : undefined}
          />,
          true
        )}
      </div>

      <div className="two">
        {field(
          "startTime",
          "Start time",
          <select {...bind("startTime")}>
            <option value="">Select start time</option>
            {TIME_SLOTS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        )}
        {field(
          "stopTime",
          "Stop time",
          <select {...bind("stopTime")}>
            <option value="">Select stop time</option>
            {TIME_SLOTS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        )}
      </div>

      <div className={`cov-est ${cov.label ? "ready" : ""}`} aria-live="polite">
        {cov.label ? (
          <>
            <span>Estimated coverage</span>
            <strong>{cov.label}</strong>
            <small>({formatTime(f.startTime)} – {formatTime(f.stopTime)})</small>
          </>
        ) : (
          <span>Select a start and stop time to calculate estimated coverage duration.</span>
        )}
      </div>

      {field("location", "Preferred location or venue", inp("location"))}
      {radios("locConfirmed", "Is the location confirmed?", ["Yes", "No", "Not sure"])}
      {field("people", "Number of people involved", inp("people", "text", { placeholder: "e.g. 2 or about 80 guests" }), true)}
      {radios("setting", "Indoor or outdoor?", ["Indoor", "Outdoor", "Both", "Not sure"])}
      {showModel(f) && (
        <div className="cond">
          <p className="grp">Portrait and editorial details</p>
          {field("subjects", "Number of models or subjects", inp("subjects"), true)}
          {field("modelDetails", "Model details (gender presentation if relevant, height, complexion, clothing size)", area("modelDetails", 3), true)}
          {field("outfits", "Outfits planned", area("outfits", 2), true)}
          {field("styling", "Individual clothing pieces and styling requirements", area("styling", 3), true)}
        </div>
      )}
    </>,
    <>
      {field("goal", "What is the goal of this shoot?", area("goal", 3))}
      {field("concept", "Describe the concept or story you want to tell", area("concept", 4), true)}
      {field("mood", "What mood or aesthetic are you aiming for?", area("mood", 2), true)}
      {field("refs", "Reference, inspiration link or mood board", area("refs", 3, "Paste links, one per line (Pinterest, Instagram, Google Drive…)"), true)}
      {field("details", "Colours, locations, props or styling details that matter", area("details", 3), true)}
      {field("shots", "Specific shots or moments you need captured", area("shots", 3), true)}
    </>,
    <>
      <fieldset className="fld">
        <legend>What do you need delivered?</legend>
        <div className="opts">{DELIVERABLES.map((d) => chip(d, d, f.deliverables.includes(d), () => toggle("deliverables", d)))}</div>
        {err.deliverables && <p className="err" role="alert">{err.deliverables}</p>}
      </fieldset>
      <div className="two">
        {field("qty", "Expected number of photos or videos", inp("qty"), true)}
        {field("format", "Preferred video format or platform", inp("format", "text", { placeholder: "e.g. Instagram Reels, YouTube" }), true)}
      </div>
      {field("timeline", "Preferred delivery timeline", inp("timeline", "text", { placeholder: "e.g. within 2 weeks" }), true)}
      {field("budget", "Budget range (Nigerian naira)", <select {...bind("budget")}><option value="">Select a range</option>{BUDGETS.map((b) => <option key={b}>{b}</option>)}</select>)}
      {field("extra", "Any additional requirements", area("extra", 3), true)}
    </>,
    <>
      <p className="muted">Check your answers. Use Edit to change anything; nothing will be lost.</p>
      {summary(f).map((s) => (
        <div className="rev" key={s.title}>
          <div className="rev-h"><h4>{s.title}</h4><button type="button" className="link" onClick={() => go(s.step)}>Edit</button></div>
          <dl>{s.rows.map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{v || "—"}</dd></div>)}</dl>
        </div>
      ))}
      <p className="privacy">Privacy notice: the details you provide are emailed directly to HYBRID.VLT so we can respond to your enquiry and plan your project. You can also send them via WhatsApp after submitting.</p>
      <label className={`opt ack ${f.ack ? "on" : ""}`}>
        <input type="checkbox" checked={f.ack} onChange={(e) => set("ack", e.target.checked)} aria-describedby="ack-e" />
        <span>I understand this is a booking enquiry, not a confirmed booking, and I agree to share these details to receive a response.</span>
      </label>
      {err.ack && <p className="err" id="ack-e" role="alert">{err.ack}</p>}
    </>,
  ];

  return (
    <div className="book" ref={top}>
      <ol className="prog" aria-label="Booking progress">
        {STEPS.map((s, i) => (
          <li key={s} className={i === step ? "now" : i < step ? "done" : ""} aria-current={i === step ? "step" : undefined}>
            <button type="button" disabled={i > step || sending} onClick={() => go(i)}><b>{i + 1}</b><span>{s}</span></button>
          </li>
        ))}
      </ol>

      {sent ? (
        <div className="sent" role="status">
          {emailState.status === "sent" ? (
            <>
              <h3>Booking enquiry sent</h3>
              <p><strong>Your enquiry has been emailed to HYBRID.VLT ({siteConfig.email}).</strong> We will review your shoot details and get back to you shortly. Want a faster reply? Send a copy on WhatsApp below. Please note this is an enquiry only—your date is not confirmed until we agree availability.</p>
            </>
          ) : (
            <>
              <h3>Your enquiry is ready to send</h3>
              <p><strong>Direct email could not be sent automatically</strong> ({emailState.error}). You can send your enquiry immediately via WhatsApp or your email app below.</p>
            </>
          )}
          <div className="cta">
            {isWhatsAppReady && <a className="btn" href={waLink(msg)} target="_blank" rel="noopener noreferrer">{emailState.status === "sent" ? "Also send on WhatsApp" : "Send on WhatsApp"}</a>}
            {emailState.status !== "sent" && (
              <button type="button" className="btn ghost" disabled={sending} onClick={() => sendViaBrevo(summary(f), msg)}>
                {sending ? "Retrying…" : "Retry email"}
              </button>
            )}
            <a className="btn ghost" href={mailHref}>Open email app</a>
            <button type="button" className="btn ghost" onClick={copy}>{copied ? "Copied" : "Copy message"}</button>
            <button type="button" className="btn ghost" onClick={() => { setSent(false); setCopied(false); }}>Edit my answers</button>
          </div>
          {!isEmailReady && <p className="dev">The fallback email address is still a placeholder in siteConfig.js.</p>}
          <details><summary>Preview the message</summary><pre>{msg}</pre></details>
        </div>
      ) : (
        <form noValidate onSubmit={(e) => { e.preventDefault(); step === 5 ? submit() : next(); }}>
          <h3 className="step-t">{STEPS[step]}</h3>
          {panes[step]}
          {Object.keys(err).length > 0 && <p className="err sum" role="alert">Please fix the highlighted fields to continue.</p>}
          <div className="nav-btns">
            {step > 0 ? <button type="button" className="btn ghost" disabled={sending} onClick={() => go(step - 1)}>Previous</button> : <span />}
            {step < 5
              ? <button type="submit" className="btn">Next</button>
              : <button type="submit" className="btn" disabled={sending}>{sending ? "SENDING ENQUIRY…" : "SEND BOOKING ENQUIRY"}</button>}
          </div>
        </form>
      )}
    </div>
  );
}
