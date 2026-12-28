import Icon from "./Icons.jsx";
import { siteConfig, waLink } from "../data/siteConfig.js";

export default function Socials() {
  const s = siteConfig.social;
  const items = [
    ["Instagram", s.instagram, <Icon n="instagram" />],
    ["TikTok", s.tiktok, <Icon n="tiktok" />],
    ["WhatsApp", waLink(), <Icon n="whatsapp" />],
    ["Email", `mailto:${siteConfig.email}`, <Icon n="mail" />],
    ...s.extra.map((x) => [x.label, x.url, <b>{x.label[0]}</b>]),
  ];
  return (
    <ul className="soc">
      {items.map(([label, url, icon]) => (
        <li key={label}>
          <a href={url} aria-label={label} title={label} {...(url.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{icon}</a>
        </li>
      ))}
    </ul>
  );
}
