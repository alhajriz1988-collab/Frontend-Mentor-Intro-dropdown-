// أشكال صفحة الهبوط نفسها، مرسومة بـ SVG. زخرفة فقط.

export function BannerShapes({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 330 150" className={className}>
      <circle cx="75" cy="75" r="75" fill="#141414" />
      <circle cx="75" cy="75" r="37" fill="none" stroke="#fff" strokeWidth="2" />
      <path d="M150 0h90v150z" fill="#4bb1da" />
      <path d="M240 0h90v150h-90z" fill="#ebd556" />
      <path d="M240 150a90 90 0 0 1 90-90v90z" fill="#8f4eb5" />
    </svg>
  );
}

export function PosterShapes({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 300 400"
      preserveAspectRatio="xMidYMid slice"
      className={className}
    >
      <path d="M0 0h300v400H0z" fill="#5b51d8" />
      <circle cx="50" cy="50" r="49" fill="none" stroke="#fff" strokeWidth="2" />
      <circle cx="50" cy="50" r="24" fill="none" stroke="#fff" strokeWidth="2" />
      <path d="M100 100a100 100 0 0 1 200 0h-50a50 50 0 0 0-100 0z" fill="#ebd556" />
      <circle cx="50" cy="150" r="50" fill="#141414" />
      <circle cx="50" cy="150" r="24" fill="none" stroke="#fff" strokeWidth="2" />
      <path d="M0 200h100v100z" fill="#4bb1da" />
      <path d="M100 300V200a100 100 0 0 1 100 100z" fill="#fafafa" />
      <path d="M200 100h100v200a100 100 0 0 1-100-100z" fill="#8f4eb5" />
      <path d="M0 300h100L0 400z" fill="#ebd556" />
      <rect x="101" y="301" width="198" height="98" rx="49" fill="#141414" />
      <circle cx="150" cy="350" r="24" fill="none" stroke="#fff" strokeWidth="2" />
      <circle cx="250" cy="350" r="24" fill="#ebd556" />
      <path d="M150 350h100" stroke="#fff" strokeWidth="2" />
    </svg>
  );
}
