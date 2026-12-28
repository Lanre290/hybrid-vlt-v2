import Media from "../components/Media.jsx";
import { siteConfig } from "../data/siteConfig.js";

export default function Hero({ onBook }) {
  const { hero } = siteConfig;
  return (
    <header id="top" className="hero">
      <div className="hero-media">
        {hero.video
          ? <video src={hero.video} poster={hero.poster || undefined} autoPlay muted loop playsInline />
          : <Media src={hero.image} label="Hero image or showreel. Set it in src/data/siteConfig.js" />}
        <div className="hero-shade" />
      </div>
      <div className="hero-top">
        <p className="word" aria-label="HYBRID.VLT">HYBRID.VLT</p>
        <p className="tc">{siteConfig.tagline}</p>
      </div>
      <div>
        <h1 className="hero-h">WE CAPTURE<br />WHAT <em>MOVES</em><br />YOU.</h1>
        <div className="hero-foot">
          <p>Photography and moving images for people, brands, events, and stories worth remembering.</p>
          <div className="cta">
            <a className="btn" href="#work">Explore Work</a>
            <button className="btn ghost" onClick={() => onBook()}>Book a Shoot</button>
          </div>
        </div>
      </div>
      <a className="scroll" href="#work" aria-label="Scroll to selected work"><i /></a>
    </header>
  );
}
