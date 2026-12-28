import { useState } from "react";
import { projects, categories } from "../data/portfolio.js";
import Media from "./Media.jsx";
import Rv from "./Reveal.jsx";

// Asymmetric rhythm: column span (of 12) and image ratio repeat every 8 projects.
const spans = [7, 5, 4, 8, 5, 7, 6, 6];
const ratios = ["4/3", "3/4", "3/4", "16/10", "4/5", "16/10", "1/1", "4/3"];
const filters = [["all", "All Work"], ["photography", "Photography"], ["videography", "Videography"]];

export default function PortfolioGallery({ onOpen }) {
  const [type, setType] = useState("all");
  const [cat, setCat] = useState("all");
  const cats = type === "all" ? [] : categories[type];
  const list = projects.filter((p) => (type === "all" || p.type === type) && (cat === "all" || p.category === cat));
  const pick = (t) => { setType(t); setCat("all"); };

  return (
    <>
      <div className="filters" role="group" aria-label="Filter work">
        {filters.map(([v, l]) => <button key={v} className={type === v ? "on" : ""} aria-pressed={type === v} onClick={() => pick(v)}>{l}</button>)}
      </div>
      {cats.length > 0 && (
        <div className="filters sub" role="group" aria-label="Filter by category">
          {["all", ...cats].map((c) => <button key={c} className={cat === c ? "on" : ""} aria-pressed={cat === c} onClick={() => setCat(c)}>{c === "all" ? "Everything" : c}</button>)}
        </div>
      )}
      {list.length === 0 && <p className="muted">No projects in this category yet.</p>}
      <ul className="grid">
        {list.map((p, i) => (
          <Rv as="li" key={p.id} className="item" delay={(i % 3) * 80} style={{ "--s": spans[i % 8], "--r": ratios[i % 8] }}>
            <button onClick={() => onOpen(p)} aria-label={`Open project: ${p.title}`}>
              <div className="frame">
                <Media src={p.image} alt={p.title} label={`${p.category}: add image`} tone={i} />
                {p.type === "videography" && <span className="play" aria-hidden="true">▶</span>}
              </div>
              <div className="cap"><h3>{p.title}</h3><span>{p.category}{p.date ? `, ${p.date}` : ""}</span></div>
            </button>
          </Rv>
        ))}
      </ul>
    </>
  );
}
