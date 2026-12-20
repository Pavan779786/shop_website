import Link from "next/link";
import { SearchX } from "lucide-react";

export default function ProductNotFound() {
  return (
    <section className="section">
      <div className="container-lux">
        <div className="empty-state mx-auto max-w-2xl">
          <div className="empty-icon">
            <SearchX size={28} />
          </div>
          <h3>This product is not available</h3>
          <p>It may have been removed or disabled. Explore our current collection to find something special.</p>
          <Link href="/shop" className="btn btn-gold btn-sm">
            Back to Shop
          </Link>
        </div>
      </div>
    </section>
  );
}
