interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = "h-6 w-6" }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="0.75"
        y="0.75"
        width="30.5"
        height="30.5"
        rx="7.25"
        fill="#0D0E12"
        stroke="rgba(255,255,255,0.14)"
        strokeWidth="1.2"
      />
      <path d="M9 22L16 8L23 22H18.8L16 15.8L13.2 22H9Z" fill="#F4F5F7" />
      <path d="M16 15.8L19.6 22H16V15.8Z" fill="#4F7CFF" />
    </svg>
  );
}
