const tones = ["#171718", "#1e1d1b", "#151617", "#1b1a19"];
// Shows your image if "src" is set, otherwise a clearly labelled placeholder.
export default function Media({ src, alt = "", label = "Placeholder image", tone = 0 }) {
  if (src) return <img src={src} alt={alt} loading="lazy" />;
  return (
    <div className="ph" style={{ backgroundColor: tones[tone % 4] }} role="img" aria-label={alt || label}>
      <span>{label}</span>
    </div>
  );
}
