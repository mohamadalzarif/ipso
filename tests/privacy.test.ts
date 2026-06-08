import { describe, expect, it } from 'vitest';
import publicPartners from '../data/generated/partners.public.json';

const restrictedKeys = ['internalNotes', 'responsibleOffice', 'agreementInventory', 'contactName', 'contactEmail', 'email', 'emergencyContact', 'strategyNotes', 'internalComments'];
const restrictedPatterns = [/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i, /drive\.google\.com/i, /docs\.google\.com/i, /agreement inventory/i, /internal note/i, /strategy note/i, /emergency contact/i];

describe('public dataset privacy', () => {
  it('does not expose restricted public keys or restricted content', () => {
    const json = JSON.stringify(publicPartners);
    for (const key of restrictedKeys) expect(json).not.toContain(`"${key}"`);
    for (const pattern of restrictedPatterns) expect(json).not.toMatch(pattern);
  });
});
