import { useId } from "react";

// Small drawings that dress the pages. All decorative: hidden from screen readers.

// A coffee bean: an oval with the S-shaped crease. Colored with CSS `color`.
export function CoffeeBean({ className, style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 40 56" aria-hidden="true" focusable="false">
      <ellipse cx="20" cy="28" rx="17" ry="25" fill="currentColor" />
      <path
        d="M20 5c-8 9 8 14 0 23s8 14 0 23"
        fill="none"
        stroke="var(--bean-crease, rgb(0 0 0 / 0.28))"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

// Three wisps of steam that keep rising (CSS .steam path animation).
export function Steam({ className }) {
  return (
    <svg className={`steam ${className ?? ""}`} viewBox="0 0 120 160" aria-hidden="true" focusable="false">
      <path d="M30 150c-14-22 14-34 0-58s14-36 0-60" />
      <path d="M60 150c-14-22 14-34 0-58s14-36 0-60" />
      <path d="M90 150c-14-22 14-34 0-58s14-36 0-60" />
    </svg>
  );
}

// A round sticker with text running around its edge; the ring turns slowly.
// `text` should be short (≈ 30 characters) — it's repeated twice around the circle.
export function RoundBadge({ text, children, className }) {
  const id = useId(); // two badges on one page must not share the path id
  return (
    <div className={`round-badge ${className ?? ""}`} aria-hidden="true">
      <svg viewBox="0 0 200 200" className="round-badge-ring">
        <defs>
          <path id={id} d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1-156 0" />
        </defs>
        <text>
          <textPath href={`#${id}`} textLength="480">
            {`${text} • ${text} • `}
          </textPath>
        </text>
      </svg>
      <div className="round-badge-center">{children}</div>
    </div>
  );
}

// A soft wave used as the top edge of a dark section (the footer). Fill = the section color.
export function Wave({ className }) {
  return (
    <svg className={className} viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M0 48c160-40 320-40 480-8s320 48 480 16 320-56 480-24v48H0Z" fill="currentColor" />
    </svg>
  );
}
