import { HotelDetailClient } from '@/components/HotelDetailClient';
import type { HotelSummary } from '@/types';

const apiBase =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://127.0.0.1:4000/api/v1';

async function fetchInitialHotel(slug: string): Promise<HotelSummary | null> {
  try {
    const res = await fetch(`${apiBase}/hotels/${slug}`, {
      next: { revalidate: 30 },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: HotelSummary };
    return json?.data ?? null;
  } catch {
    return null;
  }
}

export default async function HotelDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const initialHotel = await fetchInitialHotel(params.slug);
  return <HotelDetailClient slug={params.slug} initialHotel={initialHotel} />;
}
