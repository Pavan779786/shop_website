"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock, LogIn, UserPlus } from "lucide-react";

function safeNext(value: string | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/account";
  return value;
}

export function AuthForm({ mode, next }: { mode: "login" | "register"; next?: string }) {
  const router = useRouter();
  const isLogin = mode === "login";
  const [form, setForm] = useState({ name: "", email: "", mobile: "", address: "", identifier: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (field: keyof typeof form, value: string) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const url = isLogin ? "/api/auth/login" : "/api/auth/register";
      const payload = isLogin
        ? { identifier: form.identifier, password: form.password }
        : { name: form.name, email: form.email, mobile: form.mobile, address: form.address, password: form.password };
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }
      window.dispatchEvent(new Event("ydf:cart-refresh"));
      router.push(safeNext(next));
      router.refresh();
    } catch {
      setError("Network problem. Check your connection and try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <span className="eyebrow">{isLogin ? "Welcome Back" : "Join the Family"}</span>
        <h1>{isLogin ? "Sign In to Your Account" : "Create Your Account"}</h1>
        <p className="mb-6 text-sm leading-6 text-ivory/60">
          {isLogin
            ? "Track your orders, save your address and check out faster."
            : "Save your details, keep your cart on every device, and view your orders."}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {!isLogin ? (
            <>
              <div>
                <label className="label" htmlFor="name">Full Name *</label>
                <input id="name" className="input" value={form.name} onChange={(e) => update("name", e.target.value)} autoComplete="name" required minLength={2} maxLength={80} placeholder="Your full name" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="email">Email *</label>
                  <input id="email" type="email" className="input" value={form.email} onChange={(e) => update("email", e.target.value)} autoComplete="email" required placeholder="you@example.com" />
                </div>
                <div>
                  <label className="label" htmlFor="mobile">Mobile *</label>
                  <input id="mobile" className="input" value={form.mobile} onChange={(e) => update("mobile", e.target.value)} autoComplete="tel" inputMode="tel" required placeholder="10-digit number" />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="address">Delivery Address (optional)</label>
                <textarea id="address" className="textarea !min-h-[80px]" value={form.address} onChange={(e) => update("address", e.target.value)} autoComplete="street-address" maxLength={300} placeholder="House, street, town, district, pincode" />
              </div>
            </>
          ) : (
            <div>
              <label className="label" htmlFor="identifier">Email or Mobile Number</label>
              <input id="identifier" className="input" value={form.identifier} onChange={(e) => update("identifier", e.target.value)} autoComplete="username" required placeholder="you@example.com or 9876543210" />
            </div>
          )}

          <div>
            <label className="label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="input"
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              autoComplete={isLogin ? "current-password" : "new-password"}
              required
              placeholder={isLogin ? "Your password" : "At least 8 characters with a letter and a number"}
            />
          </div>

          {error ? <div className="form-error" role="alert">{error}</div> : null}

          <button type="submit" className="btn btn-gold btn-block btn-lg" disabled={submitting}>
            {submitting ? "Please wait..." : isLogin ? "Sign In" : "Create Account"}
            {isLogin ? <LogIn size={16} /> : <UserPlus size={16} />}
          </button>
        </form>

        <div className="mt-6 border-t border-royal/10 pt-5 text-center text-sm text-ivory/60">
          {isLogin ? (
            <>
              New to the shop?{" "}
              <Link href={next ? `/register?next=${encodeURIComponent(safeNext(next))}` : "/register"} className="font-medium text-premium hover:underline">
                Create an account
              </Link>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <Link href={next ? `/login?next=${encodeURIComponent(safeNext(next))}` : "/login"} className="font-medium text-premium hover:underline">
                Sign in
              </Link>
            </>
          )}
        </div>
        <p className="mt-4 flex items-center justify-center gap-2 text-xs text-ivory/40">
          <Lock size={12} /> Your password is stored securely and never shown to anyone.
        </p>
      </div>
    </div>
  );
}
