// A simple coffee bean drawn in SVG — used as the logo mark and when a product has no photo.
export default function BeanMark({ className }) {
  return (
    <svg className={className} viewBox="0 0 40 52" aria-hidden="true" focusable="false">
      <ellipse cx="20" cy="26" rx="17" ry="24" fill="currentColor" />
      <path
        d="M20 3c-7 9 7 17 0 23s-7 14 0 23"
        fill="none"
        stroke="var(--bean-line, #fff)"
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  );
}
