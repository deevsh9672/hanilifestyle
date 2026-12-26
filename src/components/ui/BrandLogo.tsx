import Link from "next/link";

interface BrandLogoProps {
  inverted?: boolean;
  compact?: boolean;
  size?: "sm" | "md" | "lg";
}

export function BrandLogoCrest({ size = "md", inverted = false }: { size?: "sm" | "md" | "lg"; inverted?: boolean }) {
  const dims =
    size === "lg"
      ? "h-12 w-12 sm:h-14 sm:w-14"
      : size === "sm"
      ? "h-8 w-8 sm:h-9 sm:w-9"
      : "h-9 w-9 sm:h-11 sm:w-11";

  const uid = inverted ? "hls3d-inv" : "hls3d-std";

  return (
    <span
      className={`logo-3d-shell relative inline-flex shrink-0 items-center justify-center rounded-[13px] transition-all duration-300 group-hover:scale-105 ${dims}`}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full drop-shadow-[0_6px_12px_rgba(42,14,48,0.42)]"
        aria-hidden="true"
      >
        <defs>
          {/* Outer metallic gold bevel rim */}
          <linearGradient id={`${uid}-rim`} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE6AE" />
            <stop offset="28%" stopColor="#F2A94F" />
            <stop offset="55%" stopColor="#E8892B" />
            <stop offset="82%" stopColor="#A95810" />
            <stop offset="100%" stopColor="#F6C875" />
          </linearGradient>

          {/* Deep plum 3D pillowed core */}
          <radialGradient id={`${uid}-core`} cx="36%" cy="28%" r="76%">
            <stop offset="0%" stopColor="#652771" />
            <stop offset="48%" stopColor="#3B1642" />
            <stop offset="100%" stopColor="#1D0821" />
          </radialGradient>

          {/* Sculpted 3D brushed gold letter */}
          <linearGradient id={`${uid}-gold`} x1="18" y1="14" x2="46" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF0C7" />
            <stop offset="30%" stopColor="#F8C66B" />
            <stop offset="62%" stopColor="#E8892B" />
            <stop offset="100%" stopColor="#B45E12" />
          </linearGradient>

          {/* Subtle extruded side shadow */}
          <linearGradient id={`${uid}-extrude`} x1="18" y1="18" x2="46" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6D3408" />
            <stop offset="100%" stopColor="#1A061E" />
          </linearGradient>

          {/* Glass specular arc */}
          <linearGradient id={`${uid}-gloss`} x1="32" y1="4" x2="32" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Outer metallic bevel base */}
        <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${uid}-rim)`} />
        {/* Inner deep plum recessed face */}
        <rect x="5" y="5" width="54" height="54" rx="13" fill={`url(#${uid}-core)`} />
        {/* Fine filigree inner gold frame */}
        <rect
          x="8.5"
          y="8.5"
          width="47"
          height="47"
          rx="10"
          stroke={`url(#${uid}-rim)`}
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />
        {/* Specular curved highlight */}
        <path
          d="M9 19C9 12.925 13.925 8 20 8H44C50.075 8 55 12.925 55 19V22C45 27 19 27 9 22V19Z"
          fill={`url(#${uid}-gloss)`}
        />

        {/* Royal diamond crown flourish above H */}
        <path
          d="M32 11.5L35 15L32 18L29 15L32 11.5Z"
          fill={`url(#${uid}-gold)`}
        />
        <circle cx="24" cy="15.2" r="1.2" fill="#F8C66B" fillOpacity="0.85" />
        <circle cx="40" cy="15.2" r="1.2" fill="#F8C66B" fillOpacity="0.85" />

        {/* 3D Extrusion Depth Layer */}
        <g transform="translate(1.4, 2.2)" fill={`url(#${uid}-extrude)`} opacity="0.9">
          <path d="M18.5 21H25.2V31.8H38.8V21H45.5V48.5H38.8V36.8H25.2V48.5H18.5V21Z" />
          <rect x="16" y="20" width="11.7" height="2.4" rx="1.2" />
          <rect x="36.3" y="20" width="11.7" height="2.4" rx="1.2" />
          <rect x="16" y="47" width="11.7" height="2.4" rx="1.2" />
          <rect x="36.3" y="47" width="11.7" height="2.4" rx="1.2" />
        </g>

        {/* Sculpted 3D Beveled Gold Monogram "H" */}
        <g fill={`url(#${uid}-gold)`}>
          <path d="M18.5 21H25.2V31.8H38.8V21H45.5V48.5H38.8V36.8H25.2V48.5H18.5V21Z" />
          {/* Serif top & bottom caps */}
          <rect x="16" y="20" width="11.7" height="2.4" rx="1.2" />
          <rect x="36.3" y="20" width="11.7" height="2.4" rx="1.2" />
          <rect x="16" y="47" width="11.7" height="2.4" rx="1.2" />
          <rect x="36.3" y="47" width="11.7" height="2.4" rx="1.2" />
        </g>

        {/* Crisp metallic rim glint across H crossbar */}
        <path
          d="M20 22.2H24V32.8H40V22.2H44"
          stroke="#FFF7DF"
          strokeOpacity="0.65"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
      </svg>
      {/* Subtle hover sheen sweep */}
      <span
        aria-hidden="true"
        className="logo-3d-sheen pointer-events-none absolute inset-0 overflow-hidden rounded-[13px]"
      />
    </span>
  );
}

export function BrandLogo({ inverted = false, compact = false, size = "md" }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className="group inline-flex min-w-0 items-center gap-2 focus:outline-none sm:gap-3"
    >
      <BrandLogoCrest size={size} inverted={inverted} />
      <span className="flex min-w-0 flex-col leading-none">
        <span
          className={`truncate font-display text-[15px] font-bold tracking-[0.02em] transition-colors sm:text-xl ${
            inverted
              ? "bg-gradient-to-r from-[#FFF1CD] via-[#F7C572] to-[#E8892B] bg-clip-text text-transparent"
              : "text-[#3B1642] drop-shadow-[0_1px_0_rgba(255,255,255,0.9)]"
          }`}
        >
          Hani Life Style
        </span>
        {!compact && (
          <span
            className={`mt-0.5 hidden truncate text-[9px] font-semibold uppercase tracking-[0.18em] min-[370px]:block sm:mt-1 sm:text-[10px] ${
              inverted ? "text-[#F5C575]" : "text-[#9C5C1A]"
            }`}
          >
            Family Wears · Jaipur
          </span>
        )}
      </span>
    </Link>
  );
}
