import { useEffect, useRef, useState } from "react";
// Fades content in once when it scrolls into view (disabled in CSS for reduced motion).
export default function Rv({ as: Tag = "div", delay = 0, className = "", style, children, ...rest }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref} className={`rv ${on ? "in" : ""} ${className}`} style={{ ...style, transitionDelay: `${delay}ms` }} {...rest}>{children}</Tag>;
}
