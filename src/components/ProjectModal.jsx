import { useEffect, useRef } from "react";
import Media from "./Media.jsx";

export default function ProjectModal({ project: p, onClose, onBook }) {
  const closeRef = useRef(null);
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = prev; };
  }, [onClose]);
  return (
    <div className="modal" onClick={onClose}>
      <div className="panel" role="dialog" aria-modal="true" aria-label={p.title} onClick={(e) => e.stopPropagation()}>
        <button ref={closeRef} className="x-btn" onClick={onClose} aria-label="Close project">Close ✕</button>
        <div className="m-media">
          {p.video ? <video src={p.video} poster={p.image || undefined} controls playsInline /> : <Media src={p.image} alt={p.title} label={`${p.category}: add image`} />}
        </div>
        <div className="m-text">
          <p className="muted small">{p.category}{p.date ? `, ${p.date}` : ""}</p>
          <h3>{p.title}</h3>
          <p>{p.description}</p>
          <button className="btn" onClick={() => onBook(p.service)}>Book a shoot like this</button>
        </div>
      </div>
    </div>
  );
}
