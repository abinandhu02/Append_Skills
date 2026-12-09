const letters = (text, offset) =>
  [...text].map((ch, i) => <i key={offset + i} style={{ '--i': offset + i }}>{ch}</i>);

export default function Logo({ size = 20, delay = 0 }) {
  return (
    <span className="logo" style={{ '--s': `${size}px`, '--d': `${delay}s` }} aria-label="Append Skills">
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="lg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="64" y2="64">
            <stop offset="0" stopColor="#2997ff" />
            <stop offset=".55" stopColor="#bf5af2" />
            <stop offset="1" stopColor="#ff375f" />
          </linearGradient>
        </defs>
        <path pathLength="1" d="M8 56L28 10L48 56M17 38H39" />
        <path pathLength="1" className="plus" d="M54 8V26M45 17H63" />
      </svg>
      <span className="wm" aria-hidden="true">
        {letters('APPEND', 0)}
        <b>{letters('SKILLS', 7)}</b>
      </span>
    </span>
  );
}
