import Link from "next/link";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
}: EmptyStateProps) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center rounded-3xl border border-dashed border-[#D9CCBC] bg-white/80 px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F3EDF5] text-[#3B1642]">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="font-display text-2xl font-semibold text-[#222222]">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-[#5F5754]">{description}</p>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-6 inline-flex items-center justify-center rounded-full bg-[#3B1642] px-6 py-2.5 text-sm font-semibold text-[#FBF7F0] transition hover:bg-[#2A0E30]"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
