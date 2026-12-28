import Socials from "./Socials.jsx";
import { siteConfig } from "../data/siteConfig.js";
export default function Footer() {
  return (
    <footer className="foot">
      <div>
        <p className="foot-word">HYBRID.VLT</p>
        <p className="muted">{siteConfig.tagline}</p>
      </div>
      <Socials />
      <p className="muted small">© {new Date().getFullYear()} HYBRID.VLT. All rights reserved. <a href="#top">Back to top</a></p>
    </footer>
  );
}
