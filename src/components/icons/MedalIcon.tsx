interface MedalIconProps {
  size?: number;
  variant?: "navy" | "green";
}

export default function MedalIcon({ size = 64, variant = "navy" }: MedalIconProps) {
  const circleFill = variant === "green" ? "#22c55e" : "#12294f";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 44c6-10 10-14 10-14l8 8s-6 8-10 14c-2 3-6 1-6-2s-4-3-2-6Z" fill="#86efac" />
      <path d="M54 44c-6-10-10-14-10-14l-8 8s6 8 10 14c2 3 6 1 6-2s4-3 2-6Z" fill="#86efac" />
      <circle cx="32" cy="30" r="20" fill={circleFill} />
      <path
        d="M23 30.5l6 6 12-13"
        stroke="white"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}
