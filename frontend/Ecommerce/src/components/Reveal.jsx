import { useEffect, useRef, useState } from "react";

// Fades + lifts its content in the first time it scrolls into view (CSS: .reveal / .is-in).
// delay (ms) staggers siblings: <Reveal delay={i * 80}>. Under prefers-reduced-motion the
// animation collapses to instant (index.css), so the content is simply there.
export default function Reveal({ as: Tag = "div", className = "", delay = 0, style, children, ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect(); // once is enough: scrolling back up doesn't hide it again
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      {...rest}
      ref={ref}
      className={`reveal${shown ? " is-in" : ""}${className ? ` ${className}` : ""}`}
      style={{ "--delay": `${delay}ms`, ...style }}
    >
      {children}
    </Tag>
  );
}
