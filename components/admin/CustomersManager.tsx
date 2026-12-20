"use client";

import { useEffect, useMemo, useState } from "react";
import { IndianRupee, MessageCircle, Search, UserCheck, Users } from "lucide-react";
import { apiRequest } from "@/lib/client";
import { formatDate, formatINR } from "@/lib/format";

type AdminCustomer = {
  id: string;
  name: string;
  email: string;
  mobile: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  createdAt?: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderAt: string | null;
};

export function CustomersManager() {
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest<{ customers: AdminCustomer[] }>("/api/admin/customers")
      .then((data) => {
        if (active) setCustomers(data.customers ?? []);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Could not load customers.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) => `${c.name} ${c.email} ${c.mobile} ${c.city} ${c.state}`.toLowerCase().includes(q));
  }, [customers, query]);

  const totalSpent = customers.reduce((sum, c) => sum + c.totalSpent, 0);
  const repeatBuyers = customers.filter((c) => c.totalOrders > 1).length;

  return (
    <div className="page-enter">
      <div className="admin-page-head">
        <div>
          <h1>Customers</h1>
          <p>People who created an account on your storefront, with their order count and total spending.</p>
        </div>
      </div>

      {error ? <div className="form-error mb-4" role="alert">{error}</div> : null}

      <div className="stat-grid !mb-5">
        <div className="stat-card">
          <span className="stat-label"><Users size={15} /> Customers</span>
          <div className="stat-value">{customers.length}</div>
          <p className="stat-note">Registered accounts</p>
        </div>
        <div className="stat-card">
          <span className="stat-label"><UserCheck size={15} /> Repeat Buyers</span>
          <div className="stat-value">{repeatBuyers}</div>
          <p className="stat-note">More than one order</p>
        </div>
        <div className="stat-card gold">
          <span className="stat-label"><IndianRupee size={15} /> Customer Spend</span>
          <div className="stat-value">{formatINR(totalSpent)}</div>
          <p className="stat-note">From non-cancelled orders</p>
        </div>
        <div className="stat-card">
          <span className="stat-label"><UserCheck size={15} /> Buyers</span>
          <div className="stat-value">{customers.filter((c) => c.totalOrders > 0).length}</div>
          <p className="stat-note">Customers with at least one order</p>
        </div>
      </div>

      <div className="admin-card">
        <div className="mb-4">
          <div className="relative max-w-md">
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-royal/70" />
            <input
              className="input !pl-10"
              placeholder="Search by name, mobile, email or city"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search customers"
            />
          </div>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-ivory/50">Loading customers...</p>
        ) : filtered.length === 0 ? (
          <div className="empty-state !py-10">
            <h3>{customers.length === 0 ? "No customers yet" : "No customers found"}</h3>
            <p>{customers.length === 0 ? "Customers appear here when they create an account on the storefront." : "Try a different search."}</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table !min-w-[900px]">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Mobile</th>
                  <th>Location</th>
                  <th>Orders</th>
                  <th>Total Spent</th>
                  <th>Last Order</th>
                  <th>Joined</th>
                  <th className="!text-right">Contact</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((customer) => {
                  let digits = customer.mobile.replace(/\D/g, "");
                  if (digits.length === 10) digits = `91${digits}`;
                  return (
                    <tr key={customer.id}>
                      <td>
                        <div className="font-medium text-cream">{customer.name}</div>
                        <div className="text-xs text-ivory/45">{customer.email}</div>
                      </td>
                      <td className="whitespace-nowrap">{customer.mobile}</td>
                      <td className="text-ivory/65">{[customer.city, customer.state, customer.pincode].filter(Boolean).join(", ") || "—"}</td>
                      <td>{customer.totalOrders}</td>
                      <td className="whitespace-nowrap font-semibold text-premium">{formatINR(customer.totalSpent)}</td>
                      <td className="whitespace-nowrap text-xs text-ivory/60">{customer.lastOrderAt ? formatDate(customer.lastOrderAt) : "No orders yet"}</td>
                      <td className="whitespace-nowrap text-xs text-ivory/60">{customer.createdAt ? formatDate(customer.createdAt) : "—"}</td>
                      <td className="!text-right">
                        <a
                          href={`https://wa.me/${digits}?text=${encodeURIComponent(`Hello ${customer.name}, greetings from Yashwanth Dry Fruits and Spices!`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="icon-btn !h-8 !w-8"
                          title="Message on WhatsApp"
                          aria-label={`Message ${customer.name} on WhatsApp`}
                        >
                          <MessageCircle size={14} />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
