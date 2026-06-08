import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import * as XLSX from 'xlsx';
import { Partner, PartnerSchema, PUBLIC_FIELDS } from '../lib/schema';

export const PARTNERSHIP_SHEETS = new Set([
  'Europe','Erasmus+','North America','US Affiliates (UG ISAB Only)','Asia','MENA','UK','Latin America','Global Consortia','MOU Only','agreement about to expire','Expired (Iman to Follow-Up)','Inactive (All)'
]);

const HEADER_ALIASES: Record<string, keyof Partner> = {
  'institution': 'institutionName', 'institution name': 'institutionName', 'partner university': 'institutionName', 'university': 'institutionName', 'partner': 'institutionName',
  'type': 'partnerType', 'partner type': 'partnerType', 'affiliation': 'affiliationType', 'affiliation type': 'affiliationType',
  'region': 'region', 'country': 'country', 'state': 'stateProvince', 'state/province': 'stateProvince', 'province': 'stateProvince', 'city': 'city',
  'latitude': 'latitude', 'lat': 'latitude', 'longitude': 'longitude', 'lng': 'longitude', 'long': 'longitude',
  'level': 'studentLevel', 'student level': 'studentLevel', 'terms': 'terms', 'term': 'terms', 'semester': 'terms',
  'scope': 'agreementScope', 'agreement scope': 'agreementScope', 'academic areas': 'academicAreas', 'academic area': 'academicAreas', 'discipline': 'academicAreas',
  'website': 'universityWebsite', 'university website': 'universityWebsite', 'link': 'universityWebsite', 'program page': 'programPage', 'program link': 'programPage',
  'housing': 'housingRequirement', 'housing requirement': 'housingRequirement', 'credit': 'creditRequirement', 'credit requirement': 'creditRequirement', 'english waiver': 'englishWaiver',
  'start': 'agreementStart', 'agreement start': 'agreementStart', 'start date': 'agreementStart', 'end': 'agreementEnd', 'agreement end': 'agreementEnd', 'end date': 'agreementEnd', 'expiry': 'agreementEnd', 'expiration': 'agreementEnd',
  'status': 'agreementStatus', 'agreement status': 'agreementStatus', 'responsible office': 'responsibleOffice', 'office': 'responsibleOffice',
  'notes': 'internalNotes', 'internal notes': 'internalNotes', 'comments': 'internalNotes', 'public notes': 'publicNotes'
};

const SAMPLE: Partner[] = [
  basePartner('auc-egypt-new-cairo', 'The American University in Cairo', 'Exchange', 'Bilateral', 'MENA', 'Egypt', 'New Cairo', 30.0186, 31.4997, 'Active', 'Sample'),
  basePartner('sciences-po-paris', 'Sciences Po', 'Exchange', 'Bilateral', 'Europe', 'France', 'Paris', 48.8546, 2.3405, 'Active', 'Sample'),
  basePartner('university-of-toronto', 'University of Toronto', 'Study Abroad', 'Affiliate', 'North America', 'Canada', 'Toronto', 43.6629, -79.3957, 'Active', 'Sample'),
  basePartner('kyoto-university', 'Kyoto University', 'Exchange', 'MOU', 'Asia', 'Japan', 'Kyoto', 35.0262, 135.7808, 'Expiring', 'Sample'),
];

function basePartner(id: string, name: string, type: string, affiliation: string, region: string, country: string, city: string, lat: number, lng: number, status: string, source: string): Partner {
  return { id, institutionName: name, partnerType: type, affiliationType: affiliation, region, country, stateProvince: null, city, latitude: lat, longitude: lng, studentLevel: ['Undergraduate'], terms: ['Fall','Spring'], agreementScope: ['University-wide'], academicAreas: [], universityWebsite: null, programPage: null, housingRequirement: null, creditRequirement: null, englishWaiver: null, agreementStart: null, agreementEnd: null, agreementStatus: status, responsibleOffice: 'IPSO', internalNotes: source === 'Sample' ? 'Sample-only internal note for local authenticated preview.' : null, publicNotes: 'Verify availability with IPSO before applying.', sourceSheet: source, sourceRow: 1, isStudentVisible: status !== 'Expired' && status !== 'Inactive', dataQualityFlags: [] };
}

function cleanHeader(value: unknown) { return String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' '); }
function asText(value: unknown): string | null { const text = String(value ?? '').trim(); return text ? text : null; }
function splitList(value: unknown): string[] { return String(value ?? '').split(/[;,/|\n]+/).map((v) => v.trim()).filter(Boolean); }
function asNumber(value: unknown): number | null { const n = Number(value); return Number.isFinite(n) ? n : null; }

function asDate(value: unknown): string | null {
  if (value == null || value === '') return null;
  if (typeof value === 'number') {
    const d = XLSX.SSF.parse_date_code(value);
    return d ? `${d.y.toString().padStart(4,'0')}-${String(d.m).padStart(2,'0')}-${String(d.d).padStart(2,'0')}` : null;
  }
  const parsed = new Date(String(value));
  return Number.isNaN(parsed.getTime()) ? asText(value) : parsed.toISOString().slice(0, 10);
}

function slug(input: string) { return input.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
function stableId(row: Partial<Partner>, sheet: string) { return `${slug(row.institutionName || 'partner')}-${crypto.createHash('sha1').update([row.city,row.country,sheet].join('|')).digest('hex').slice(0,8)}`; }

function rowLooksNonPartner(row: Record<string, unknown>) {
  const joined = Object.values(row).map((v) => String(v ?? '')).join(' ').toLowerCase();
  if (!joined.trim()) return true;
  return /^(total|tally|notes?|instructions?)\b/.test(joined.trim()) || joined.includes('do not delete');
}

export function normalizeWorkbook(workbookPath?: string): Partner[] {
  if (!workbookPath || !fs.existsSync(workbookPath)) return SAMPLE;
  const workbook = XLSX.readFile(workbookPath, { cellDates: false });
  const partners: Partner[] = [];
  for (const sheetName of workbook.SheetNames) {
    if (!PARTNERSHIP_SHEETS.has(sheetName)) continue;
    const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets[sheetName], { defval: null });
    rawRows.forEach((raw, index) => {
      if (rowLooksNonPartner(raw)) return;
      const partial: Partial<Partner> = {};
      for (const [header, value] of Object.entries(raw)) {
        const field = HEADER_ALIASES[cleanHeader(header)];
        if (!field) continue;
        if (field === 'studentLevel' || field === 'terms' || field === 'agreementScope' || field === 'academicAreas') (partial as any)[field] = splitList(value);
        else if (field === 'latitude' || field === 'longitude') (partial as any)[field] = asNumber(value);
        else if (field === 'agreementStart' || field === 'agreementEnd') (partial as any)[field] = asDate(value);
        else (partial as any)[field] = asText(value);
      }
      if (!partial.institutionName) return;
      const status = sheetName.toLowerCase().includes('expired') ? 'Expired' : sheetName.toLowerCase().includes('inactive') ? 'Inactive' : sheetName.toLowerCase().includes('expire') ? 'Expiring' : (partial.agreementStatus || 'Active');
      const flags: string[] = [];
      if (!partial.city) flags.push('missing_city');
      if (!partial.country) flags.push('missing_country');
      if (!partial.universityWebsite && !partial.programPage) flags.push('missing_website');
      if (partial.latitude == null || partial.longitude == null) flags.push('needs_geocoding');
      const partner: Partner = PartnerSchema.parse({
        id: stableId(partial, sheetName), institutionName: partial.institutionName, partnerType: partial.partnerType ?? 'Unspecified', affiliationType: partial.affiliationType ?? null, region: partial.region ?? inferRegion(sheetName), country: partial.country ?? null, stateProvince: partial.stateProvince ?? null, city: partial.city ?? null, latitude: partial.latitude ?? null, longitude: partial.longitude ?? null, studentLevel: partial.studentLevel ?? [], terms: partial.terms ?? [], agreementScope: partial.agreementScope ?? [], academicAreas: partial.academicAreas ?? [], universityWebsite: partial.universityWebsite ?? null, programPage: partial.programPage ?? null, housingRequirement: partial.housingRequirement ?? null, creditRequirement: partial.creditRequirement ?? null, englishWaiver: partial.englishWaiver ?? null, agreementStart: partial.agreementStart ?? null, agreementEnd: partial.agreementEnd ?? null, agreementStatus: status, responsibleOffice: partial.responsibleOffice ?? null, internalNotes: partial.internalNotes ?? null, publicNotes: partial.publicNotes ?? null, sourceSheet: sheetName, sourceRow: index + 2, isStudentVisible: !['Expired','Inactive'].includes(status), dataQualityFlags: flags,
      });
      partners.push(partner);
    });
  }
  return dedupe(partners);
}

function inferRegion(sheet: string) { return ['Europe','Asia','MENA','UK','Latin America','North America'].find((r) => sheet.includes(r)) ?? null; }
function dedupe(partners: Partner[]) {
  const seen = new Map<string, number>();
  return partners.map((p) => {
    const key = slug(`${p.institutionName}-${p.city || ''}-${p.country || ''}`);
    const count = seen.get(key) ?? 0;
    seen.set(key, count + 1);
    return count ? { ...p, id: `${p.id}-${count + 1}`, dataQualityFlags: [...new Set([...p.dataQualityFlags, 'possible_duplicate'])] } : p;
  });
}

export function publicPartner(p: Partner) {
  const out: Record<string, unknown> = {};
  for (const field of PUBLIC_FIELDS) out[field] = p[field];
  return out;
}

export function makeQualityReport(partners: Partner[]) {
  const duplicates = partners.filter((p) => p.dataQualityFlags.includes('possible_duplicate')).map((p) => p.id);
  return {
    generatedAt: new Date().toISOString(),
    totalRecords: partners.length,
    missingCity: partners.filter((p) => !p.city).length,
    missingCountry: partners.filter((p) => !p.country).length,
    missingWebsite: partners.filter((p) => !p.universityWebsite && !p.programPage).length,
    missingCoordinates: partners.filter((p) => p.latitude == null || p.longitude == null).length,
    duplicatedInstitutions: duplicates,
    rowsNeedingManualReview: partners.filter((p) => p.dataQualityFlags.length > 0).map((p) => ({ id: p.id, sourceSheet: p.sourceSheet, sourceRow: p.sourceRow, flags: p.dataQualityFlags })),
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const workbookPath = process.argv[2] ?? process.env.WORKBOOK_PATH;
  const partners = normalizeWorkbook(workbookPath);
  const outDir = path.join(process.cwd(), 'data/generated');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'partners.normalized.json'), JSON.stringify(partners, null, 2));
  fs.writeFileSync(path.join(outDir, 'partners.internal.json'), JSON.stringify(partners, null, 2));
  fs.writeFileSync(path.join(outDir, 'partners.public.json'), JSON.stringify(partners.filter((p) => p.isStudentVisible).map(publicPartner), null, 2));
  fs.writeFileSync(path.join(outDir, 'data_quality_report.json'), JSON.stringify(makeQualityReport(partners), null, 2));
  console.log(`Generated ${partners.length} partner records in ${outDir}`);
}
