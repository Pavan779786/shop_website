import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountClient } from "@/components/site/AccountClient";
import { getCustomerSession } from "@/lib/auth";
import { findCustomerById } from "@/lib/customers";
import { getOrdersForCustomer } from "@/lib/orders";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "My Account" };

export default async function AccountPage() {
  const session = await getCustomerSession();
  if (!session) redirect("/login?next=/account");
  const customer = await findCustomerById(session.id);
  if (!customer) redirect("/login?next=/account");
  const orders = await getOrdersForCustomer(customer.id);
  const orderSummaries = orders.map((order) => ({ ...order, publicToken: undefined }));

  return (
    <>
      <section className="page-hero !pb-12">
        <div className="container-lux">
          <span className="eyebrow">My Account</span>
          <h1>Hello, {customer.name.split(" ")[0]}</h1>
          <p>View your orders, follow their status, and keep your delivery details up to date.</p>
        </div>
      </section>
      <section className="section !pt-10">
        <div className="container-lux">
          <AccountClient
            initialProfile={{
              name: customer.name,
              email: customer.email,
              mobile: customer.mobile,
              address: customer.address,
              city: customer.city,
              state: customer.state,
              pincode: customer.pincode,
            }}
            orders={orderSummaries}
          />
        </div>
      </section>
    </>
  );
}
