export type CrimeType =
  | 'Theft'
  | 'Assault'
  | 'Robbery'
  | 'Burglary'
  | 'Vandalism'
  | 'Drug Offense'
  | 'Fraud'
  | 'Other';

export type CrimeStatus = 'Open' | 'Closed' | 'Under Investigation';

export interface CrimeIncident {
  id: string;
  type: CrimeType;
  lat: number;
  lng: number;
  dateTime: Date;
  status: CrimeStatus;
  description: string;
  location: string;
}

export type PatrolStatus = 'Active' | 'Responding' | 'Off Duty';

export interface PatrolUnit {
  id: string;
  name: string;
  lat: number;
  lng: number;
  status: PatrolStatus;
}

export interface CrimeStats {
  total: number;
  open: number;
  closed: number;
  underInvestigation: number;
  byType: Record<CrimeType, number>;
  byHour: number[];
  byDay: { date: string; count: number }[];
  topLocations: { location: string; count: number }[];
}

export type InsightSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type InsightType = 'hotspot' | 'temporal' | 'alert' | 'resource';

export interface AIInsight {
  id: string;
  type: InsightType;
  severity: InsightSeverity;
  title: string;
  description: string;
  recommendation: string;
}

export type AppView = 'upload' | 'map' | 'stats' | 'insights' | 'settings';

export interface AppState {
  view: AppView;
  incidents: CrimeIncident[];
  patrolUnits: PatrolUnit[];
  stats: CrimeStats | null;
  insights: AIInsight[];
  isLoading: boolean;
  dataSource: 'none' | 'demo' | 'csv';
  setView: (view: AppView) => void;
  setIncidents: (incidents: CrimeIncident[]) => void;
  runAnalysis: () => void;
  loadDemoData: () => void;
}
