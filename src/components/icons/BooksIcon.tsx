export default function BooksIcon({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="6" width="24" height="7" rx="1.5" fill="#f97316" />
      <rect x="6" y="15" width="24" height="7" rx="1.5" fill="#fb923c" />
      <rect x="6" y="24" width="20" height="7" rx="1.5" fill="#ec4899" />
      <rect x="24" y="8" width="4" height="3" rx="0.5" fill="white" fillOpacity="0.7" />
    </svg>
  );
}
