import { useEffect, useRef, useState } from "react";
import { services } from "../data/services.js";
import { siteConfig, isWhatsAppReady, isEmailReady, waLink } from "../data/siteConfig.js";

const STEPS = ["Details", "Needs", "Shoot", "Direction", "Deliverables", "Review"];
const DELIVERABLES = ["Edited photographs", "Cinematic reels", "Brand or promotional videos", "Event highlight film", "Social media content", "Other deliverables", "Not sure yet, let's discuss"];
// Edit these ranges to match your pricing.
const BUDGETS = ["Under ₦100,000", "₦100,000 – ₦250,000", "₦250,000 – ₦500,000", "₦500,000 – ₦1,000,000", "Above ₦1,000,000", "Not sure yet, let's discuss"];
const initial = {
  name: "", email: "", phone: "", brand: "", instagram: "",
  services: [], projectDesc: "",
  date: "", altDate: "", location: "", locConfirmed: "", hours: "", people: "", setting: "",
  subjects: "", modelDetails: "", outfits: "", styling: "",
  goal: "", concept: "", mood: "", refs: "", details: "", shots: "",
  deliverables: [], qty: "", format: "", timeline: "", budget: "", extra: "", ack: false,
};

const svcName = (id) => (id === "other" ? "Other / Custom Project" : services.find((s) => s.id === id)?.name || id);
const showModel = (f) => f.services.some((id) => id === "portrait" || id === "editorial");
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };

// One source of truth for the review screen AND the WhatsApp message.
function summary(f) {
  return [
    { title: "Your details", step: 0, rows: [["Name", f.name], ["Email", f.email], ["WhatsApp / phone", f.phone], ["Brand / company", f.brand], ["Instagram", f.instagram]] },
    { title: "What you need", step: 1, rows: [["Services", f.services.map(svcName).join(", ")], ["Project description", f.projectDesc]] },
    { title: "Shoot details", step: 2, rows: [
      ["Preferred date", f.date], ["Alternative date", f.altDate], ["Location / venue", f.location], ["Location confirmed", f.locConfirmed],
      ["Duration / coverage hours", f.hours], ["People involved", f.people], ["Indoor / outdoor", f.setting],
      ...(showModel(f) ? [["Number of models / subjects", f.subjects], ["Model details", f.modelDetails], ["Outfits planned", f.outfits], ["Clothing pieces and styling", f.styling]] : []),
    ] },
    { title: "Creative direction", step: 3, rows: [["Goal of the shoot", f.goal], ["Concept / story", f.concept], ["Mood / aesthetic", f.mood], ["References / links", f.refs], ["Colours, locations, props, styling", f.details], ["Specific shots or moments", f.shots]] },
    { title: "Deliverables and budget", step: 4, rows: [["Deliverables", f.deliverables.join(", ")], ["Expected number of photos / videos", f.qty], ["Video format / platform", f.format], ["Delivery timeline", f.timeline], ["Budget (NGN)", f.budget], ["Additional requirements", f.extra]] },
  ];
}
function buildMessage(f) {
  const out = ["*HYBRID.VLT: BOOKING ENQUIRY*", "(Enquiry only. Dates are subject to availability and confirmation.)"];
  summary(f).forEach((s) => {
    const rows = s.rows.filter(([, v]) => v);
    if (rows.length) { out.push("", `*${s.title.toUpperCase()}*`); rows.forEach(([l, v]) => out.push(`${l}: ${v}`)); }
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

  const submit = () => {
    for (let s = 0; s < 5; s++) {
      const e = validate(s, f);
      if (Object.keys(e).length) { setErr(e); go(s); setErr(e); return; }
    }
    const e = validate(5, f);
    setErr(e);
    if (Object.keys(e).length) return;
    const m = buildMessage(f);
    setMsg(m);
    setSent(true);
    if (isWhatsAppReady) window.open(waLink(m), "_blank", "noopener");
  };
  const copy = async () => { try { await navigator.clipboard.writeText(msg); setCopied(true); } catch { setCopied(false); } };
  const mailHref = `mailto:${siteConfig.email}?subject=${encodeURIComponent("Booking enquiry: HYBRID.VLT")}&body=${encodeURIComponent(msg)}`;

  const photo = services.filter((s) => s.group === "photography");
  const video = services.filter((s) => s.group === "videography");
  const svcChip = (s) => chip(s.id, s.name, f.services.includes(s.id), () => toggle("services", s.id));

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
        {field("date", "Preferred shoot date", inp("date", "date", { min: today() }))}
        {field("altDate", "Alternative date", inp("altDate", "date", { min: today() }), true)}
      </div>
      {field("location", "Preferred location or venue", inp("location"))}
      {radios("locConfirmed", "Is the location confirmed?", ["Yes", "No", "Not sure"])}
      <div className="two">
        {field("hours", "Estimated duration or coverage hours", inp("hours", "text", { placeholder: "e.g. 3 hours" }), true)}
        {field("people", "Number of people involved", inp("people", "text", { placeholder: "e.g. 2 or about 80 guests" }), true)}
      </div>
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
      <p className="privacy">Privacy notice: the details you provide are used only to respond to your enquiry and plan your project. This website does not store them. They are placed in a WhatsApp message that you send yourself.</p>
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
            <button type="button" disabled={i > step} onClick={() => go(i)}><b>{i + 1}</b><span>{s}</span></button>
          </li>
        ))}
      </ol>

      {sent ? (
        <div className="sent" role="status">
          <h3>{isWhatsAppReady ? "Your enquiry is ready in WhatsApp" : "Your enquiry is ready to send"}</h3>
          {isWhatsAppReady
            ? <p><strong>Press Send in WhatsApp to complete delivery.</strong> If WhatsApp did not open or you closed it, use the buttons below. Opening WhatsApp does not guarantee the message was delivered, and this is an enquiry only. Your date is not confirmed until we reply and agree availability.</p>
            : <p><strong>The studio's WhatsApp number has not been configured yet</strong> (site owner: edit src/data/siteConfig.js). You can send the same message by email or copy it.</p>}
          <div className="cta">
            {isWhatsAppReady && <a className="btn" href={waLink(msg)} target="_blank" rel="noopener noreferrer">Open WhatsApp again</a>}
            <a className="btn ghost" href={mailHref}>Send by email instead</a>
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
            {step > 0 ? <button type="button" className="btn ghost" onClick={() => go(step - 1)}>Previous</button> : <span />}
            {step < 5 ? <button type="submit" className="btn">Next</button> : <button type="submit" className="btn">SEND BOOKING ENQUIRY</button>}
          </div>
        </form>
      )}
    </div>
  );
}
