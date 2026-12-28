import Socials from "../components/Socials.jsx";
import Icon from "../components/Icons.jsx";
import Rv from "../components/Reveal.jsx";
import { siteConfig, waLink, isWhatsAppReady, isEmailReady } from "../data/siteConfig.js";

export default function Contact({ onBook }) {
  return (
    <section id="contact" className="sec contact">
      <Rv>
        <h2 className="h2">Let's talk</h2>
        <p className="lead">Have a question before you book? Message us directly.</p>
        <div className="cta">
          <a className="btn" href={waLink("Hello HYBRID.VLT, I have a question about a shoot.")} target="_blank" rel="noopener noreferrer"><Icon n="whatsapp" /> WhatsApp us</a>
          <a className="btn ghost" href={`mailto:${siteConfig.email}`}><Icon n="mail" /> {siteConfig.email}</a>
          <button className="btn ghost" onClick={() => onBook()}>Book a Shoot</button>
        </div>
        {(!isWhatsAppReady || !isEmailReady) && (
          <p className="dev">Setup needed: add your real WhatsApp number and email in src/data/siteConfig.js. Visitors will not see this notice once both are set.</p>
        )}
        <p className="muted small">Follow the work</p>
        <Socials />
      </Rv>
    </section>
  );
}
