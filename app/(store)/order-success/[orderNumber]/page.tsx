import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, MessageCircle, ShieldAlert } from "lucide-react";
import { OrderSummary } from "@/components/site/OrderDetail";
import { whatsappNumber } from "@/lib/format";
import { getOrderByNumber } from "@/lib/orders";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Order Placed" };

type SuccessProps = {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ token?: string; wa?: string }>;
};

export default async function OrderSuccessPage({ params, searchParams }: SuccessProps) {
  const { orderNumber } = await params;
  const { token, wa } = await searchParams;
  const order = await getOrderByNumber(decodeURIComponent(orderNumber));
  if (!order || !token || order.publicToken !== token) notFound();

  const settings = await getSettings();
  const whatsappUrl = `https://wa.me/${whatsappNumber(settings.whatsapp)}?text=${encodeURIComponent(order.whatsappMessage)}`;
  const whatsappOpened = wa === "1";

  return (
    <>
      <section className="page-hero !pb-12">
        <div className="container-lux">
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#6fcf8a]/40 bg-[#2d8246]/20 text-[#9fe4ad]">
              <CheckCircle2 size={30} />
            </span>
            <div>
              <span className="eyebrow">Order Saved</span>
              <h1 className="!mb-2">Thank You, {order.customerName.split(" ")[0]}!</h1>
              <p>
                Your order <strong className="text-premium">#{order.orderNumber}</strong> is saved with the shop. The
                shop will contact you to confirm it.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section !pt-10">
        <div className="container-lux space-y-6">
          {whatsappOpened ? (
            <div className="form-success flex items-start gap-3">
              <MessageCircle size={18} className="mt-0.5 shrink-0" />
              <span>
                A WhatsApp tab opened with your order message. <strong>Press send in WhatsApp</strong> so the shop
                receives it. If you did not see the tab, use the button below.
              </span>
            </div>
          ) : (
            <div className="form-error flex items-start gap-3">
              <ShieldAlert size={18} className="mt-0.5 shrink-0" />
              <span>
                Your order is saved, but WhatsApp did not open automatically. Tap <strong>Send Order on WhatsApp</strong>{" "}
                below, review the message, and press send.
              </span>
            </div>
          )}

          <OrderSummary order={order} whatsappUrl={whatsappUrl} />

          <div className="admin-card">
            <h2 className="mb-3 flex items-center gap-2 font-playfair text-xl text-cream">
              <MessageCircle size={18} className="text-royal" /> WhatsApp Message Preview
            </h2>
            <pre className="max-h-80 overflow-auto whitespace-pre-wrap rounded-xl border border-royal/15 bg-ink/60 p-4 text-sm leading-6 text-ivory/75">
              {order.whatsappMessage}
            </pre>
            <p className="mt-3 text-xs leading-5 text-ivory/45">
              This message is ready, but it is not sent yet. You must press send in WhatsApp. The shop confirms your
              order and payment status after checking it.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link href="/shop" className="btn btn-outline btn-sm">
              Continue Shopping
            </Link>
            <Link href="/account" className="btn btn-ghost btn-sm">
              View My Orders
            </Link>
            <Link href="/contact" className="btn btn-ghost btn-sm">
              Contact the Shop
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
