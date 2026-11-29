// The Porch Stories mark: a half sun setting behind a porch rail.
export default function Logo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="8" fill="#c8553d" />
      <path d="M8 19a8 8 0 0 1 16 0z" fill="#fff1cf" />
      <g fill="#fff1cf" fillOpacity=".9">
        <rect x="5" y="20" width="22" height="2" rx="1" />
        <rect x="8" y="22" width="2" height="5" rx="1" />
        <rect x="15" y="22" width="2" height="5" rx="1" />
        <rect x="22" y="22" width="2" height="5" rx="1" />
      </g>
    </svg>
  );
}
