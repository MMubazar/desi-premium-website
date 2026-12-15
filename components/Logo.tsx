export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <defs>
        <radialGradient id="lm-g" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#ffcf6e" />
          <stop offset="60%" stopColor="#e8862c" />
          <stop offset="100%" stopColor="#8a1f1a" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="22" fill="#2a0d12" stroke="#e8c07a" strokeWidth="1.5" />
      <path d="M24 6 L41 36 Q24 44 7 36 Z" fill="url(#lm-g)" />
      <path d="M24 6 L41 36 Q24 44 7 36 Z" fill="none" stroke="#5a1410" strokeWidth="1.2" />
      <circle cx="20" cy="26" r="3" fill="#b3261e" />
      <circle cx="29" cy="30" r="2.6" fill="#b3261e" />
      <circle cx="24" cy="18" r="2.2" fill="#b3261e" />
      <path d="M15 33c3-2 6 1 9-1s6 1 9-1" stroke="#4d7d2a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export default function Logo() {
  return (
    <span className="logo">
      <LogoMark />
      <span className="logo-text">Oasis Pizza</span>
    </span>
  );
}
