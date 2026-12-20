import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="auth-wrap">
      <div className="empty-state mx-auto w-full max-w-2xl">
        <div className="empty-icon">
          <Compass size={28} />
        </div>
        <p className="eyebrow center !text-xs">Error 404</p>
        <h3>This page could not be found</h3>
        <p>The link may be old or the page may have moved. Return to the shop to continue browsing.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-gold btn-sm">
            Back to Home
          </Link>
          <Link href="/shop" className="btn btn-outline btn-sm">
            Visit the Shop
          </Link>
        </div>
      </div>
    </div>
  );
}
