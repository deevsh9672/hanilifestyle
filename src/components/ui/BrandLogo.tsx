import Link from "next/link";

interface BrandLogoProps {
  inverted?: boolean;
  compact?: boolean;
}

export function BrandLogo({ inverted = false, compact = false }: BrandLogoProps) {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5 focus:outline-none">
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display text-lg font-bold tracking-tight transition-transform duration-300 group-hover:scale-105 ${
          inverted
            ? "bg-[#E8892B] text-[#2A0E30]"
            : "bg-[#3B1642] text-[#FBF7F0]"
        }`}
      >
        H
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-lg font-semibold tracking-wide sm:text-xl ${
            inverted ? "text-[#FBF7F0]" : "text-[#3B1642]"
          }`}
        >
          Hani Life Style
        </span>
        {!compact && (
          <span
            className={`mt-1 text-[10px] font-medium uppercase tracking-[0.18em] ${
              inverted ? "text-[#E8892B]" : "text-[#5F5754]"
            }`}
          >
            Family Wears · Jaipur
          </span>
        )}
      </span>
    </Link>
  );
}
