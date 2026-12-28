import { useEffect, useState } from "react";
const links = [["Work", "work"], ["Photography", "photography"], ["Videography", "videography"], ["About", "about"], ["Contact", "contact"]];

export default function Navbar({ onBook }) {
  const [open, setOpen] = useState(false);
  const [sc, setSc] = useState(false);
  useEffect(() => {
    const f = () => setSc(window.scrollY > 80);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <nav className={`nav ${sc || open ? "sc" : ""}`} aria-label="Main">
      <a className="brand" href="#top" onClick={() => setOpen(false)}>HYBRID.VLT</a>
      <button className={`burger ${open ? "x" : ""}`} aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
        <span /><span />
      </button>
      <div id="menu" className={`menu ${open ? "open" : ""}`}>
        {links.map(([l, id]) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{l}</a>)}
        <button className="btn sm" onClick={() => { setOpen(false); onBook(); }}>Book a Shoot</button>
      </div>
    </nav>
  );
}
