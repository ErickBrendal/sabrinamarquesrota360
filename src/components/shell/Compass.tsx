// Bússola da identidade ROTA (SVG próprio).
export function Compass({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="none" stroke="#BD9BFF" strokeWidth="2" />
      <circle cx="32" cy="32" r="22" fill="none" stroke="#BD9BFF" strokeOpacity=".45" strokeWidth="1.5" />
      <path d="M32 6 L37 32 L32 58 L27 32 Z" fill="#FFD60A" />
      <path d="M32 32 L37 32 L32 58 L27 32 Z" fill="#BD9BFF" />
      <path d="M6 32 L32 28 L58 32 L32 36 Z" fill="#F4F1FF" fillOpacity=".35" />
      <circle cx="32" cy="32" r="3.5" fill="#16112C" stroke="#FFD60A" strokeWidth="2" />
    </svg>
  );
}
