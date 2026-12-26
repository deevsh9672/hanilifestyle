export function MarqueeTicker() {
  const phrases = [
    "Sanganer Heritage Craft",
    "New Festive & Wedding Collection",
    "Men · Women · Kids Family Wears",
    "Free Delivery Above ₹1,499",
    "Cash on Delivery & Razorpay UPI",
    "7-Day Easy Size Exchange",
    "Visit Us in Sanganer, Jaipur",
  ];

  const loop = [...phrases, ...phrases];

  return (
    <div className="overflow-hidden border-y border-[#E8892B]/30 bg-gradient-to-r from-[#2A0E30] via-[#3B1642] to-[#2A0E30] py-2.5 text-[#FCE3AE]">
      <div className="animate-marquee items-center gap-8">
        {loop.map((text, idx) => (
          <span
            key={idx}
            className="inline-flex shrink-0 items-center gap-8 text-[11px] font-semibold uppercase tracking-[0.22em] sm:text-xs"
          >
            <span>{text}</span>
            <span className="h-1.5 w-1.5 rotate-45 bg-[#E8892B]" aria-hidden="true" />
          </span>
        ))}
      </div>
    </div>
  );
}
