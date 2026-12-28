import { services } from "../data/services.js";
import Rv from "../components/Reveal.jsx";

function Group({ id, title, light, onBook, note }) {
  const list = services.filter((s) => s.group === id);
  return (
    <section id={id} className={`sec svc ${light ? "light" : ""}`}>
      <Rv className="svc-head">
        <h2 className="h2">{title}</h2>
        <p className="note">{note}</p>
      </Rv>
      <ul>
        {list.map((s) => (
          <Rv as="li" key={s.id} className="row">
            <h3>{s.name}</h3>
            <p>{s.desc}</p>
            <button className="btn sm" onClick={() => onBook(s.id)} aria-label={`Book this service: ${s.name}`}>Book This Service</button>
          </Rv>
        ))}
      </ul>
    </section>
  );
}

export default function Services({ onBook }) {
  return (
    <>
      <Group id="photography" title="Photography" onBook={onBook} note="Still frames, composed with intent." />
      <Group id="videography" title="Videography" light onBook={onBook} note="Motion, sound and pacing." />
    </>
  );
}
