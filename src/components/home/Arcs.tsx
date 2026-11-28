type Props = { className?: string };

// Fine champagne arcs, echoing the flourishes of the logo.
export default function Arcs({ className = "" }: Props) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 520 520"
      fill="none"
      className={`pointer-events-none absolute text-champagne ${className}`}
    >
      <circle cx="520" cy="0" r="250" stroke="currentColor" strokeWidth="1" opacity="0.55" />
      <circle cx="520" cy="0" r="300" stroke="currentColor" strokeWidth="1" opacity="0.35" />
      <circle cx="520" cy="0" r="350" stroke="currentColor" strokeWidth="1" opacity="0.2" />
    </svg>
  );
}
