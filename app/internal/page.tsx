export default async function InternalPage() {
  if (process.env.NEXT_PUBLIC_PUBLIC_ONLY === 'true') {
    return <main className="mx-auto max-w-3xl p-8"><h1 className="text-3xl font-bold">Internal dashboard not included</h1><p className="mt-4 text-slate-600">This public static build intentionally excludes internal partnership data. Build without PUBLIC_ONLY=true only for an authenticated institutional environment.</p></main>;
  }
  const [{ default: Dashboard }, { default: partners }, { default: qualityReport }] = await Promise.all([
    import('@/components/Dashboard'),
    import('@/data/generated/partners.internal.json'),
    import('@/data/generated/data_quality_report.json'),
  ]);
  return <Dashboard mode="internal" partners={partners} qualityReport={qualityReport} />;
}
