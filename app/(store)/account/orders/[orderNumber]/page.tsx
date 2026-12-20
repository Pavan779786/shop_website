import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { OrderSummary } from "@/components/site/OrderDetail";
import { getCustomerSession } from "@/lib/auth";
import { whatsappNumber } from "@/lib/format";
import { getOrderByNumber } from "@/lib/orders";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Order Details" };

export default async function AccountOrderPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const session = await getCustomerSession();
  if (!session) redirect("/login?next=/account");
  const { orderNumber } = await params;
  const order = await getOrderByNumber(decodeURIComponent(orderNumber));
  if (!order || order.customerId !== session.id) notFound();

  const settings = await getSettings();
  const whatsappUrl = `https://wa.me/${whatsappNumber(settings.whatsapp)}?text=${encodeURIComponent(order.whatsappMessage)}`;

  return (
    <>
      <section className="page-hero !pb-12">
        <div className="container-lux">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/account">My Account</Link>
            <span>/</span>
            <span className="text-ivory/75">Order #{order.orderNumber}</span>
          </nav>
          <span className="eyebrow">Order Details</span>
          <h1>Order #{order.orderNumber}</h1>
          <p>Track the progress of your order and send it again on WhatsApp if needed.</p>
        </div>
      </section>
      <section className="section !pt-10">
        <div className="container-lux space-y-6">
          <OrderSummary order={order} whatsappUrl={whatsappUrl} />
          <Link href="/account" className="btn btn-outline btn-sm">
            ← Back to My Orders
          </Link>
        </div>
      </section>
    </>
  );
}
