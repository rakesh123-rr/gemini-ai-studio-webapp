interface IconProps {
  className?: string;
}

export function CarIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 17H3.5a1 1 0 0 1-1-1v-4.2a1 1 0 0 1 .4-.8L5.5 8.5l1.6-3.2A1.5 1.5 0 0 1 8.4 4.5h7.2a1.5 1.5 0 0 1 1.3.8l1.6 3.2 2.6 2.5a1 1 0 0 1 .4.8V16a1 1 0 0 1-1 1H19" />
      <path d="M6 8.5h12" />
      <circle cx="7.5" cy="17" r="2" />
      <circle cx="16.5" cy="17" r="2" />
      <path d="M9.5 17h5" />
    </svg>
  );
}

export function BikeIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="5.5" cy="16.5" r="3" />
      <circle cx="18.5" cy="16.5" r="3" />
      <path d="M5.5 16.5 9.5 10h4.5l2.5 3.5" />
      <path d="M13 6.5h3l1.5 3.5-2.5 3.5" />
      <path d="M8.5 16.5h5" />
    </svg>
  );
}

export function ScooterIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="6" cy="17" r="2.5" />
      <circle cx="18" cy="17" r="2.5" />
      <path d="M8.5 17h6.5" />
      <path d="M15 17l-1.5-8.5H16" />
      <path d="M4.5 14.5 7 10.5h4.5l1 4" />
    </svg>
  );
}

export function AddToCartIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="9" cy="20" r="1.5" />
      <circle cx="17" cy="20" r="1.5" />
      <path d="M3 4h2.5l2.2 10.5a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.7L20.5 8H7" />
      <path d="M14 4v4M12 6h4" />
    </svg>
  );
}
