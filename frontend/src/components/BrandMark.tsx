interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = "h-6 w-6" }: BrandMarkProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <rect
        x="0.75"
        y="0.75"
        width="30.5"
        height="30.5"
        rx="5"
        fill="#050507"
        stroke="rgba(221,221,221,0.22)"
        strokeWidth="1.2"
      />
      <path
        d="M9 23V9H17.2C20.2 9 22 10.6 22 13.3C22 15.3 20.9 16.7 19.1 17.2L22.5 23H18.4L15.4 17.7H12.5V23H9ZM12.5 14.8H16.6C17.9 14.8 18.6 14.2 18.6 13.2C18.6 12.2 17.9 11.7 16.6 11.7H12.5V14.8Z"
        fill="#DDDDDD"
      />
      <rect x="20" y="21" width="4" height="2" fill="#C2141B" />
    </svg>
  );
}
