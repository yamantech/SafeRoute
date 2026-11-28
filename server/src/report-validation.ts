import type {Category, CommunityReportRequest} from '../../shared/contracts.ts';
export class InputError extends Error {}
const str = (value: unknown, label: string, min: number, max: number) => {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) throw new InputError(`${label} must be ${min}–${max} characters.`);
  return value.trim();
};
export function validateReport(value: unknown): CommunityReportRequest {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new InputError('Expected a report.');
  const v = value as Record<string, unknown>;
  const clientSubmissionId = str(v.clientSubmissionId, 'Submission ID', 36, 36);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(clientSubmissionId)) throw new InputError('Invalid submission ID.');
  const category = str(v.category, 'Disruption type', 1, 20) as Category;
  if (!['landslide','flood','accident','closure','other'].includes(category)) throw new InputError('Choose a valid disruption type.');
  const locationDescription = str(v.locationDescription, 'Location description', 3, 160);
  const description = str(v.description, 'Description', 10, 1000);
  const incidentDate = str(v.incidentDate, 'Incident date', 10, 10);
  const date = new Date(`${incidentDate}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(incidentDate) || !Number.isFinite(date.valueOf()) || date.toISOString().slice(0,10) !== incidentDate) throw new InputError('Enter a valid incident date.');
  const todayNepal = new Date(Date.now() + 345*60*1000).toISOString().slice(0,10);
  if (incidentDate > todayNepal) throw new InputError('Incident date cannot be in the future.');
  let incidentTime: string | null = null;
  if (v.incidentTime !== undefined && v.incidentTime !== null && v.incidentTime !== '') {
    incidentTime = str(v.incidentTime, 'Incident time', 5, 5);
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(incidentTime)) throw new InputError('Enter a valid incident time.');
    if (Date.parse(`${incidentDate}T${incidentTime}:00+05:45`) > Date.now() + 300000) throw new InputError('Incident time cannot be in the future.');
  }
  let coordinates: [number,number] | undefined;
  if (v.coordinates !== undefined && v.coordinates !== null) {
    if (!Array.isArray(v.coordinates) || v.coordinates.length !== 2 || !v.coordinates.every(x => typeof x === 'number' && Number.isFinite(x)) || v.coordinates[0] < 80 || v.coordinates[0] > 89 || v.coordinates[1] < 26 || v.coordinates[1] > 31) throw new InputError('Coordinates must be within Nepal’s approximate bounds.');
    coordinates = [v.coordinates[0],v.coordinates[1]];
  }
  let evidenceUrl: string | null = null;
  if (v.evidenceUrl !== undefined && v.evidenceUrl !== null && v.evidenceUrl !== '') {
    const raw = str(v.evidenceUrl, 'Evidence URL', 1, 2048); let url: URL;
    try {url = new URL(raw);} catch {throw new InputError('Enter a valid HTTPS evidence URL.');}
    if (url.protocol !== 'https:' || url.username || url.password) throw new InputError('Evidence URL must use HTTPS and contain no credentials.');
    evidenceUrl = url.href;
  }
  return {clientSubmissionId, category, locationDescription, coordinates, incidentDate, incidentTime, description, evidenceUrl};
}
