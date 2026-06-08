'use client';
import { useMemo, useState } from 'react';
import Fuse from 'fuse.js';
import Papa from 'papaparse';
import { Download, Globe2, Search } from 'lucide-react';
import PartnerMap from './PartnerMap';
import type { Partner } from '@/lib/schema';

const value = (v: unknown) => (v == null || v === '' ? 'Unknown' : String(v));
const uniq = (rows: Partial<Partner>[], key: keyof Partner) => Array.from(new Set(rows.flatMap((r) => Array.isArray(r[key]) ? (r[key] as string[]) : [value(r[key])]))).sort();

export default function Dashboard({ mode, partners, qualityReport }: { mode: 'public' | 'internal'; partners: Partial<Partner>[]; qualityReport?: any }) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [selectedId, setSelectedId] = useState<string | undefined>(partners[0]?.id);
  const fuse = useMemo(() => new Fuse(partners, { keys: ['institutionName','city','country','region'], threshold: 0.35 }), [partners]);
  const searched = query ? fuse.search(query).map((r) => r.item) : partners;
  const filtered = searched.filter((p) => Object.entries(filters).every(([k, v]) => !v || value((p as any)[k]) === v || (Array.isArray((p as any)[k]) && (p as any)[k].includes(v))));
  const selected = filtered.find((p) => p.id === selectedId) ?? filtered[0];
  const fields = mode === 'internal' ? ['region','country','partnerType','agreementStatus','terms','studentLevel','sourceSheet','responsibleOffice'] : ['region','country','partnerType','terms','studentLevel','agreementScope'];
  const exportCsv = () => {
    const csv = Papa.unparse(filtered);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = `${mode}-partners.csv`; link.click(); URL.revokeObjectURL(url);
  };
  const total = partners.length;
  const missingCoordinates = partners.filter((p) => p.latitude == null || p.longitude == null).length;
  const missingWebsites = partners.filter((p) => !p.universityWebsite && !p.programPage).length;
  const active = partners.filter((p) => p.agreementStatus === 'Active').length;

  return <main className="mx-auto flex max-w-7xl flex-col gap-6 p-4 lg:p-8">
    <header className="rounded-3xl bg-gradient-to-br from-blue-950 to-cyan-700 p-6 text-white shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-sm uppercase tracking-[0.25em] text-cyan-100">American University in Cairo</p><h1 className="mt-2 text-3xl font-bold">{mode === 'public' ? 'Study Abroad Explorer' : 'Global Partnership Portfolio'}</h1><p className="mt-2 max-w-3xl text-cyan-50">Interactive MVP using a local JSON data layer, OpenStreetMap tiles, and privacy-safe public publishing defaults.</p></div><Globe2 size={56} /></div>
    </header>
    {mode === 'internal' && <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-900">Placeholder password protection only. Replace with AUC/SMIE authentication before deploying internal data.</div>}
    <section className="grid gap-3 md:grid-cols-4">
      {[['Visible results', filtered.length], ['Total records', total], ['Missing coordinates', missingCoordinates], ['Missing websites', missingWebsites], ...(mode === 'internal' ? [['Active partnerships', active]] : [])].map(([label, count]) => <div key={label} className="rounded-2xl bg-white p-4 shadow"><p className="text-sm text-slate-500">{label}</p><p className="text-3xl font-bold text-blue-950">{count}</p></div>)}
    </section>
    <section className="grid gap-4 rounded-2xl bg-white p-4 shadow lg:grid-cols-[1fr_260px]">
      <label className="relative"><Search className="absolute left-3 top-3 text-slate-400" size={20} /><input aria-label="Search partners" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search institution, city, country, or region" className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3" /></label>
      {mode === 'internal' && <button onClick={exportCsv} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-900 px-4 py-3 font-semibold text-white"><Download size={18}/>Export visible CSV</button>}
      <div className="grid gap-3 lg:col-span-2 md:grid-cols-3 lg:grid-cols-6">{fields.map((field) => <select key={field} aria-label={`Filter by ${field}`} value={filters[field] || ''} onChange={(e) => setFilters((f) => ({ ...f, [field]: e.target.value }))} className="rounded-xl border border-slate-200 p-3"><option value="">All {field}</option>{uniq(partners, field as keyof Partner).map((v) => <option key={v} value={v}>{v}</option>)}</select>)}</div>
    </section>
    {filtered.length === 0 ? <div className="rounded-2xl bg-white p-8 text-center shadow">No partnerships match the current search and filters.</div> : <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]"><div className="h-[560px]"><PartnerMap partners={filtered} selectedId={selected?.id} onSelect={setSelectedId} /></div><aside className="rounded-2xl bg-white p-5 shadow"><h2 className="text-2xl font-bold text-blue-950">{selected?.institutionName}</h2><p className="mt-1 text-slate-600">{[selected?.city, selected?.country].filter(Boolean).join(', ')}</p><dl className="mt-4 space-y-2 text-sm">{['region','partnerType','affiliationType','studentLevel','terms','agreementScope','academicAreas','agreementStatus'].map((k) => <div key={k} className="flex justify-between gap-3 border-b py-2"><dt className="font-medium text-slate-500">{k}</dt><dd className="text-right">{Array.isArray((selected as any)?.[k]) ? (selected as any)[k].join(', ') : value((selected as any)?.[k])}</dd></div>)}</dl>{selected?.programPage || selected?.universityWebsite ? <a className="mt-5 block rounded-xl bg-cyan-700 px-4 py-3 text-center font-semibold text-white" href={(selected.programPage || selected.universityWebsite) as string} target="_blank">View program / institution website</a> : <p className="mt-5 rounded-xl bg-slate-100 p-3 text-sm text-slate-600">No public website is currently available.</p>}</aside></section>}
    {mode === 'internal' && <section className="rounded-2xl bg-white p-4 shadow"><h2 className="text-xl font-bold">Data-quality panel</h2><p className="text-sm text-slate-600">Rows needing review: {qualityReport?.rowsNeedingManualReview?.length ?? 0}</p><div className="mt-4 max-h-80 overflow-auto"><table className="w-full text-left text-sm"><thead><tr>{['Institution','Country','Status','Flags','Source'].map((h) => <th className="border-b p-2" key={h}>{h}</th>)}</tr></thead><tbody>{filtered.map((p) => <tr key={p.id}><td className="border-b p-2">{p.institutionName}</td><td className="border-b p-2">{value(p.country)}</td><td className="border-b p-2">{p.agreementStatus}</td><td className="border-b p-2">{p.dataQualityFlags?.join(', ')}</td><td className="border-b p-2">{p.sourceSheet}:{p.sourceRow}</td></tr>)}</tbody></table></div></section>}
  </main>;
}
