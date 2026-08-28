// Server Component — no 'use client'.
// Awaits the Promise<params> that Next.js 15+ passes to page components,
// then hands the resolved id to the Client Component.
import { ProductPageView } from '@/components/product/product-page-view';

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <ProductPageView id={id} />
    </div>
  );
}
