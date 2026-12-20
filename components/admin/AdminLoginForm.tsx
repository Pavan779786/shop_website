"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LockKeyhole, LogIn } from "lucide-react";

export function AdminLoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const safeNext = next && next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin";

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Sign-in failed.");
        setSubmitting(false);
        return;
      }
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Network problem. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-card max-w-[460px]">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-royal/35 bg-royal/10 text-premium">
          <LockKeyhole size={22} />
        </span>
        <div>
          <p className="font-cinzel text-sm font-bold tracking-[0.16em] text-premium">SHOP OWNER</p>
          <p className="text-xs tracking-[0.14em] text-ivory/50">ADMIN PORTAL</p>
        </div>
      </div>
      <h1 className="!mt-0">Admin Sign In</h1>
      <p className="mb-6 text-sm leading-6 text-ivory/60">
        Manage products, prices, stock, orders, customers and shop content from one place.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label className="label" htmlFor="admin-identifier">Username or Email</label>
          <input
            id="admin-identifier"
            className="input"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            autoComplete="username"
            required
            placeholder="admin"
          />
        </div>
        <div>
          <label className="label" htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
            placeholder="Your admin password"
          />
        </div>
        {error ? <div className="form-error" role="alert">{error}</div> : null}
        <button type="submit" className="btn btn-gold btn-block btn-lg" disabled={submitting}>
          {submitting ? "Signing in..." : "Sign In to Admin"} <LogIn size={16} />
        </button>
      </form>
      <p className="mt-6 text-center text-xs text-ivory/45">
        Customer account?{" "}
        <Link href="/login" className="text-premium hover:underline">
          Sign in here
        </Link>{" "}
        ·{" "}
        <Link href="/" className="text-premium hover:underline">
          Back to shop
        </Link>
      </p>
    </div>
  );
}
