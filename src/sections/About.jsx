import Media from "../components/Media.jsx";
import Rv from "../components/Reveal.jsx";
import { siteConfig } from "../data/siteConfig.js";

export default function About() {
  return (
    <section id="about" className="sec about">
      <Rv className="about-text">
        <h2 className="h2">About HYBRID.VLT</h2>
        <p className="lead">HYBRID.VLT is built around one idea: a photograph and a film are two ways of telling the same story.</p>
        <p>Every project starts with the story, the person, the brand or the event, and how it should feel. From there we decide what to shoot, how to light it and what to leave out.</p>
        <p>We pay attention to small details, like a gesture, a texture or the light at a certain hour. The aim is work that feels deliberate and looks like the people in it.</p>
        <p>Add your own story here in <code>src/sections/About.jsx</code>. Keep it factual and in your own words.</p>
      </Rv>
      <Rv className="about-img" delay={120}>
        <Media src={siteConfig.about.image} alt="Portrait or behind the scenes" label="Add a portrait or behind-the-scenes image" tone={1} />
      </Rv>
    </section>
  );
}
