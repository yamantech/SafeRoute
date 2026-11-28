export type Category = 'landslide' | 'flood' | 'closure' | 'accident' | 'other';
export interface Observation {
  source: 'reliefweb' | 'manual'; sourceId: string; sourceUrl: string; publisher: string;
  title: string; description?: string | null; publishedAt: string | null; detectedAt: string;
  lastConfirmedAt: string | null; category: Category;
  incidentAt?: string | null; roadSection?: string; updateType?: 'disruption' | 'reopening' | 'update';
  relatedSourceId?: string | null; freshness?: 'recent' | 'stale' | 'historical' | 'unknown';
  verification: 'unverified'; corridor: 'narayangadh-muglin';
  location: { label: string; precision: 'unresolved' | 'approximate' | 'exact';
    point?: {type: 'Point'; coordinates: [number, number]};
    reviewRequired: boolean; reviewNote: string; reviewedBy?: string };
}
export interface IncidentResponse { observations: Observation[]; sourceStatus: string; bipadStatus: 'not-connected' }

export interface CommunityReportRequest {
  clientSubmissionId: string;
  category: Category;
  locationDescription: string;
  coordinates?: [number, number];
  incidentDate: string;
  incidentTime?: string | null;
  description: string;
  evidenceUrl?: string | null;
}
export interface CommunityReportResponse {
  id: string;
  submission: 'received';
  moderation: 'pending-review';
  verification: 'unverified';
  locationConfidence: 'unreviewed';
  roadCondition: 'unknown';
  duplicate: boolean;
}
