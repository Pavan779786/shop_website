import { OrderManager } from "@/components/admin/OrderManager";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrderManager orderId={id} />;
}
