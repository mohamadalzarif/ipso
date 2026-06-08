import { describe, expect, it } from 'vitest';
import * as XLSX from 'xlsx';
import os from 'node:os';
import path from 'node:path';
import { writeFileSync } from 'node:fs';
import { normalizeWorkbook, publicPartner } from '../scripts/normalize-partners';

describe('partner normalization', () => {
  it('normalizes partnership sheets and skips ISAB Partner Email List data', () => {
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet([
      { 'Institution Name': 'Example University', City: 'Rome', Country: 'Italy', Latitude: 41.9, Longitude: 12.5, Terms: 'Fall; Spring', Notes: 'internal planning note' },
      { 'Institution Name': 'Total active partners' },
    ]), 'Europe');
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet([{ Name: 'Private Contact', Email: 'secret@example.edu' }]), 'ISAB Partner Email List');
    const file = path.join(os.tmpdir(), `partners-${Date.now()}.xlsx`);
    writeFileSync(file, XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }));

    const partners = normalizeWorkbook(file);
    expect(partners).toHaveLength(1);
    expect(partners[0]).toMatchObject({ institutionName: 'Example University', city: 'Rome', country: 'Italy', sourceSheet: 'Europe', isStudentVisible: true });
    expect(JSON.stringify(partners)).not.toContain('secret@example.edu');
  });

  it('adds data-quality flags for records needing manual review', () => {
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet([{ 'Institution Name': 'Missing Location University' }]), 'Asia');
    const file = path.join(os.tmpdir(), `partners-missing-${Date.now()}.xlsx`);
    writeFileSync(file, XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }));
    const [partner] = normalizeWorkbook(file);
    expect(partner.dataQualityFlags).toEqual(expect.arrayContaining(['missing_city', 'missing_country', 'missing_website', 'needs_geocoding']));
  });

  it('removes internal-only fields from public records', () => {
    const partner = normalizeWorkbook()[0];
    const publicRecord = publicPartner(partner);
    expect(publicRecord).not.toHaveProperty('internalNotes');
    expect(publicRecord).not.toHaveProperty('responsibleOffice');
  });
});
