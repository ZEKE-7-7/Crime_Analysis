import { create } from 'zustand';
import { AppState, AppView, CrimeIncident } from '@/types';
import {
  generateMockIncidents,
  generatePatrolUnits,
  computeStats,
  generateInsights,
} from '@/utils/dataUtils';

export const useAppStore = create<AppState>((set, get) => ({
  view: 'upload',
  incidents: [],
  patrolUnits: generatePatrolUnits(),
  stats: null,
  insights: [],
  isLoading: false,
  dataSource: 'none',

  setView: (view: AppView) => set({ view }),

  setIncidents: (incidents: CrimeIncident[]) => {
    set({ incidents, dataSource: 'csv' });
  },

  runAnalysis: () => {
    set({ isLoading: true });
    setTimeout(() => {
      const { incidents } = get();
      const stats = computeStats(incidents);
      const insights = generateInsights(incidents, stats);
      set({ stats, insights, isLoading: false, view: 'map' });
    }, 1200);
  },

  loadDemoData: () => {
    set({ isLoading: true });
    setTimeout(() => {
      const incidents = generateMockIncidents(160);
      const stats = computeStats(incidents);
      const insights = generateInsights(incidents, stats);
      set({
        incidents,
        stats,
        insights,
        isLoading: false,
        dataSource: 'demo',
        view: 'map',
      });
    }, 800);
  },
}));
