import Link from "next/link";
import { CheckCircle2, Package, ArrowRight } from "lucide-react";

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
      <div className="rounded-3xl border border-[#E6DCD0] bg-white p-8 shadow-editorial sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-semibold text-[#3B1642] sm:text-4xl">
          Thank You for Your Order!
        </h1>
        <p className="mt-3 text-sm text-[#5F5754]">
          We&apos;ve received your order at Hani Life Style, Sanganer, Jaipur. An email update will be sent at each main fulfillment step.
        </p>

        <div className="mt-6 inline-flex items-center gap-2 rounded-2xl border border-[#E6DCD0] bg-[#FBF7F0] px-5 py-3 text-sm">
          <Package className="h-4 w-4 text-[#E8892B]" />
          <span className="text-[#5F5754]">Order Number:</span>
          <strong className="font-mono text-[#3B1642]">{orderNumber}</strong>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href={`/account/orders/${orderNumber}`}
            className="inline-flex items-center gap-2 rounded-full bg-[#3B1642] px-6 py-3 text-sm font-semibold text-[#FBF7F0] transition hover:bg-[#2A0E30]"
          >
            Track Order & Invoice
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/shop"
            className="inline-flex items-center rounded-full border border-[#3B1642]/25 bg-white px-6 py-3 text-sm font-semibold text-[#3B1642] hover:bg-[#F3EDF5]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
