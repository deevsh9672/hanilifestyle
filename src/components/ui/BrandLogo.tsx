import Link from "next/link";

interface BrandLogoProps {
  inverted?: boolean;
  compact?: boolean;
  size?: "sm" | "md" | "lg";
}

export function BrandLogoCrest({
  size = "md",
  inverted = false,
}: {
  size?: "sm" | "md" | "lg";
  inverted?: boolean;
}) {
  const dims =
    size === "lg"
      ? "h-13 w-13 sm:h-15 sm:w-15"
      : size === "sm"
      ? "h-8 w-8 sm:h-9 sm:w-9"
      : "h-10 w-10 sm:h-11 sm:w-11";

  const uid = inverted ? "hls3d-inv" : "hls3d-std";

  return (
    <span
      className={`logo-3d-shell relative inline-flex shrink-0 items-center justify-center rounded-[14px] transition-all duration-300 group-hover:scale-105 ${dims}`}
    >
      <svg
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full drop-shadow-[0_7px_14px_rgba(42,14,48,0.44)]"
        aria-hidden="true"
      >
        <defs>
          {/* Outer brushed champagne-gold bevel */}
          <linearGradient id={`${uid}-rim`} x1="6" y1="4" x2="74" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF0C4" />
            <stop offset="25%" stopColor="#F4B257" />
            <stop offset="52%" stopColor="#E8892B" />
            <stop offset="78%" stopColor="#9E4E0D" />
            <stop offset="100%" stopColor="#F7C978" />
          </linearGradient>

          {/* Pillowed royal plum & silk-wine velvet core */}
          <radialGradient id={`${uid}-core`} cx="34%" cy="26%" r="78%">
            <stop offset="0%" stopColor="#6D2A7A" />
            <stop offset="46%" stopColor="#3B1642" />
            <stop offset="100%" stopColor="#1B061F" />
          </radialGradient>

          {/* Sculpted metallic gold HLS letters */}
          <linearGradient id={`${uid}-gold`} x1="16" y1="22" x2="64" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF4D2" />
            <stop offset="32%" stopColor="#F9CA72" />
            <stop offset="65%" stopColor="#E8892B" />
            <stop offset="100%" stopColor="#B55D12" />
          </linearGradient>

          {/* Glass specular arc */}
          <linearGradient id={`${uid}-gloss`} x1="40" y1="6" x2="40" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Outer metallic bevel squircle */}
        <rect x="2" y="2" width="76" height="76" rx="20" fill={`url(#${uid}-rim)`} />
        {/* Inner deep plum recessed medallion */}
        <rect x="5.5" y="5.5" width="69" height="69" rx="16.5" fill={`url(#${uid}-core)`} />
        {/* Couture stitched double-line inner border */}
        <rect
          x="9.5"
          y="9.5"
          width="61"
          height="61"
          rx="13"
          stroke={`url(#${uid}-rim)`}
          strokeOpacity="0.48"
          strokeWidth="0.9"
          strokeDasharray="3 2"
        />

        {/* Glossy curved dome highlight */}
        <path
          d="M11 24C11 16.268 17.268 10 25 10H55C62.732 10 69 16.268 69 24V27C55 33 25 33 11 27V24Z"
          fill={`url(#${uid}-gloss)`}
        />

        {/* Unique boutique hanger + royal diamond flourish above HLS */}
        <g stroke={`url(#${uid}-gold)`} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M40 14C41.8 14 43 15.1 43 16.6C43 17.8 42.1 18.6 40 19.6V21.5" />
          <path d="M27 25.5L40 21.3L53 25.5" />
        </g>
        <path d="M40 11L42 13L40 15L38 13L40 11Z" fill={`url(#${uid}-gold)`} />

        {/* 3D Extruded Depth Shadow for "HLS" */}
        <text
          x="41.2"
          y="53.6"
          textAnchor="middle"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontWeight="700"
          fontSize="26"
          letterSpacing="1.5"
          fill="#120416"
          opacity="0.88"
        >
          HLS
        </text>

        {/* Sculpted Metallic Gold "HLS" Monogram */}
        <text
          x="40"
          y="52"
          textAnchor="middle"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontWeight="700"
          fontSize="26"
          letterSpacing="1.5"
          fill={`url(#${uid}-gold)`}
          stroke="#FFF4CE"
          strokeWidth="0.35"
          strokeOpacity="0.65"
        >
          HLS
        </text>

        {/* Subtle ornamental divider beneath HLS */}
        <path
          d="M22 60H36M44 60H58"
          stroke={`url(#${uid}-gold)`}
          strokeWidth="1"
          strokeLinecap="round"
          strokeOpacity="0.7"
        />
        <path d="M40 58.2L42.2 60L40 61.8L37.8 60L40 58.2Z" fill={`url(#${uid}-gold)`} />
      </svg>

      {/* Specular shimmer sweep on hover */}
      <span
        aria-hidden="true"
        className="logo-3d-sheen pointer-events-none absolute inset-0 overflow-hidden rounded-[14px]"
      />
    </span>
  );
}

export function BrandLogo({ inverted = false, compact = false, size = "md" }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className="group inline-flex min-w-0 items-center gap-2 focus:outline-none sm:gap-3"
      aria-label="Hani Life Style — Home"
    >
      <BrandLogoCrest size={size} inverted={inverted} />
      <span className="flex min-w-0 flex-col leading-none">
        <span
          className={`truncate font-display text-[15px] font-bold tracking-[0.02em] sm:text-xl ${
            inverted
              ? "bg-gradient-to-r from-[#FFF3D4] via-[#F7C775] to-[#E8892B] bg-clip-text text-transparent"
              : "text-[#3B1642]"
          }`}
        >
          Hani Life Style
        </span>
        {!compact && (
          <span
            className={`mt-0.5 hidden truncate text-[9px] font-semibold uppercase tracking-[0.18em] min-[370px]:block sm:mt-1 sm:text-[10px] ${
              inverted ? "text-[#F5C575]" : "text-[#A65B12]"
            }`}
          >
            Family Wears · Jaipur
          </span>
        )}
      </span>
    </Link>
  );
}
