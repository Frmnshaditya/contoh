interface BotanicalDividerProps {
  className?: string;
  variant?: 'leaf' | 'hairline';
}

export function BotanicalDivider({
  className = '',
  variant = 'leaf',
}: BotanicalDividerProps) {
  if (variant === 'hairline') {
    return (
      <div
        className={`flex items-center justify-center gap-4 ${className}`}
        aria-hidden="true"
      >
        <span className="h-px w-12 bg-[#C7A982]/50" />
        <span className="h-1.5 w-1.5 rotate-45 border border-[#C7A982]" />
        <span className="h-px w-12 bg-[#C7A982]/50" />
      </div>
    );
  }

  return (
    <div
      className={`flex items-center justify-center gap-4 ${className}`}
      aria-hidden="true"
    >
      <span className="h-px w-14 bg-[#40352F]/15" />
      <svg
        width="28"
        height="18"
        viewBox="0 0 28 18"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-[#A6AA98]"
      >
        <path
          d="M14 16V4M14 12C11.2 12 9 9.8 9 7C11.8 7 14 9.2 14 12ZM14 9.5C16.8 9.5 19 7.3 19 4.5C16.2 4.5 14 6.7 14 9.5Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="h-px w-14 bg-[#40352F]/15" />
    </div>
  );
}
