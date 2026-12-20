import type { Metadata } from "next";
import { CheckoutForm } from "@/components/site/CheckoutForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container-lux">
          <span className="eyebrow">Secure &amp; Simple</span>
          <h1>Checkout</h1>
          <p>Enter your delivery details, choose Cash on Delivery or Pay at Store, and place your order.</p>
        </div>
      </section>
      <section className="section">
        <div className="container-lux">
          <CheckoutForm />
        </div>
      </section>
    </>
  );
}
