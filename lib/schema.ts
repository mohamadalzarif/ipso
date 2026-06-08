import { z } from 'zod';

export const PartnerSchema = z.object({
  id: z.string(),
  institutionName: z.string(),
  partnerType: z.string().nullable(),
  affiliationType: z.string().nullable(),
  region: z.string().nullable(),
  country: z.string().nullable(),
  stateProvince: z.string().nullable(),
  city: z.string().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  studentLevel: z.array(z.string()),
  terms: z.array(z.string()),
  agreementScope: z.array(z.string()),
  academicAreas: z.array(z.string()),
  universityWebsite: z.string().nullable(),
  programPage: z.string().nullable(),
  housingRequirement: z.string().nullable(),
  creditRequirement: z.string().nullable(),
  englishWaiver: z.string().nullable(),
  agreementStart: z.string().nullable(),
  agreementEnd: z.string().nullable(),
  agreementStatus: z.string(),
  responsibleOffice: z.string().nullable(),
  internalNotes: z.string().nullable(),
  publicNotes: z.string().nullable(),
  sourceSheet: z.string(),
  sourceRow: z.number(),
  isStudentVisible: z.boolean(),
  dataQualityFlags: z.array(z.string()),
});

export type Partner = z.infer<typeof PartnerSchema>;

export type PublicPartner = Omit<Partner, 'internalNotes' | 'responsibleOffice'>;

export const PUBLIC_FIELDS = [
  'id','institutionName','partnerType','affiliationType','region','country','stateProvince','city','latitude','longitude','studentLevel','terms','agreementScope','academicAreas','universityWebsite','programPage','housingRequirement','creditRequirement','englishWaiver','agreementStart','agreementEnd','agreementStatus','publicNotes','sourceSheet','sourceRow','isStudentVisible','dataQualityFlags'
] as const;
