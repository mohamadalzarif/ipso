'use client';
import dynamic from 'next/dynamic';
import type { Partner } from '@/lib/schema';

const LeafletMap = dynamic(() => import('./leaflet/LeafletMap'), { ssr: false, loading: () => <div className="grid h-full min-h-80 place-items-center rounded-2xl bg-slate-200 text-slate-600">Loading map…</div> });
export default function PartnerMap({ partners, selectedId, onSelect }: { partners: Partial<Partner>[]; selectedId?: string; onSelect?: (id: string) => void }) {
  return <LeafletMap partners={partners} selectedId={selectedId} onSelect={onSelect} />;
}
