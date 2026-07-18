import { cn } from "@/lib/utils";

interface LogoMarkProps {
  className?: string;
  size?: number;
}

/** Campus calendar + buzz pulse — clean mark for CampusBuzz */
export function LogoMark({ className, size = 32 }: LogoMarkProps) {
  const uid = `cb${size}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="10" fill={`url(#${uid}-g)`} />
      <rect
        x="10"
        y="13"
        width="20"
        height="16"
        rx="3"
        fill="white"
        fillOpacity="0.96"
      />
      <path
        d="M15 11.5v4M25 11.5v4"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M10 18h20"
        stroke={`url(#${uid}-g)`}
        strokeWidth="1.6"
        strokeOpacity="0.45"
      />
      <circle cx="15.5" cy="23" r="1.7" fill="#14B8A6" />
      <circle cx="20" cy="23" r="1.7" fill="#1E40AF" />
      <circle cx="24.5" cy="23" r="1.7" fill="#7C3AED" />
      <circle cx="15.5" cy="27.5" r="1.7" fill="#7C3AED" />
      <circle cx="20" cy="27.5" r="1.7" fill="#14B8A6" />
      <circle cx="29.5" cy="12" r="3.2" fill="#FBBF24" />
      <circle cx="29.5" cy="12" r="1.4" fill="white" />
      <defs>
        <linearGradient
          id={`${uid}-g`}
          x1="4"
          y1="2"
          x2="36"
          y2="38"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#7C3AED" />
          <stop offset="0.55" stopColor="#6D28D9" />
          <stop offset="1" stopColor="#1E40AF" />
        </linearGradient>
      </defs>
    </svg>
  );
}

interface LogoProps {
  className?: string;
  showWordmark?: boolean;
  size?: number;
}

export function Logo({ className, showWordmark = true, size = 32 }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoMark size={size} />
      {showWordmark && (
        <span className="text-lg font-semibold tracking-tight text-foreground">
          Campus<span className="text-primary">Buzz</span>
        </span>
      )}
    </div>
  );
}
