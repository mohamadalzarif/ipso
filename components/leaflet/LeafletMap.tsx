'use client';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import type { Partner } from '@/lib/schema';

const icon = L.divIcon({
  className: 'auc-map-pin',
  html: '<span style="display:block;width:18px;height:18px;border-radius:9999px;background:#0e7490;border:3px solid white;box-shadow:0 2px 8px rgba(15,23,42,.35)"></span>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

export default function LeafletMap({ partners, selectedId, onSelect }: { partners: Partial<Partner>[]; selectedId?: string; onSelect?: (id: string) => void }) {
  const mapped = partners.filter((p) => typeof p.latitude === 'number' && typeof p.longitude === 'number');
  return <MapContainer center={[25, 10]} zoom={2} scrollWheelZoom className="min-h-96">
    <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
    {mapped.map((p) => <Marker key={p.id} position={[p.latitude as number, p.longitude as number]} icon={icon} eventHandlers={{ click: () => p.id && onSelect?.(p.id) }} opacity={selectedId && selectedId !== p.id ? 0.55 : 1}>
      <Popup><strong>{p.institutionName}</strong><br />{[p.city, p.country].filter(Boolean).join(', ')}<br />{p.universityWebsite ? <a href={p.universityWebsite} target="_blank">Website</a> : null}</Popup>
    </Marker>)}
  </MapContainer>;
}
