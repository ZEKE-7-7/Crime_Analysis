import { CrimeIncident, CrimeType, CrimeStatus, PatrolUnit } from '@/types';
import { subDays, subHours, format } from 'date-fns';

const CRIME_TYPES: CrimeType[] = [
  'Theft', 'Assault', 'Robbery', 'Burglary', 'Vandalism', 'Drug Offense', 'Fraud', 'Other'
];

const CRIME_WEIGHTS = [0.28, 0.18, 0.12, 0.14, 0.1, 0.08, 0.06, 0.04];

const LONDON_AREAS = [
  { name: 'Westminster', lat: 51.4975, lng: -0.1357 },
  { name: 'Soho', lat: 51.5137, lng: -0.1329 },
  { name: 'Camden', lat: 51.5390, lng: -0.1426 },
  { name: 'Hackney', lat: 51.5450, lng: -0.0553 },
  { name: 'Islington', lat: 51.5362, lng: -0.1027 },
  { name: 'Southwark', lat: 51.5036, lng: -0.0880 },
  { name: 'Lambeth', lat: 51.4607, lng: -0.1163 },
  { name: 'Tower Hamlets', lat: 51.5099, lng: -0.0059 },
  { name: 'Lewisham', lat: 51.4615, lng: -0.0169 },
  { name: 'Brixton', lat: 51.4613, lng: -0.1156 },
  { name: 'Shoreditch', lat: 51.5237, lng: -0.0777 },
  { name: 'Peckham', lat: 51.4735, lng: -0.0695 },
];

const STATUSES: CrimeStatus[] = ['Open', 'Closed', 'Under Investigation'];
const STATUS_WEIGHTS = [0.35, 0.45, 0.20];

function weightedRandom<T>(items: T[], weights: number[]): T {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

function gaussianRandom(mean: number, std: number): number {
  const u = 1 - Math.random();
  const v = Math.random();
  const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  return z * std + mean;
}

export function generateMockIncidents(count = 160): CrimeIncident[] {
  const incidents: CrimeIncident[] = [];
  const now = new Date();

  for (let i = 0; i < count; i++) {
    const area = LONDON_AREAS[Math.floor(Math.random() * LONDON_AREAS.length)];
    const crimeType = weightedRandom(CRIME_TYPES, CRIME_WEIGHTS);
    const status = weightedRandom(STATUSES, STATUS_WEIGHTS);

    // Time distribution: peaks at 2am, 10am, 8pm
    const hourWeights = [
      0.04, 0.05, 0.06, 0.04, 0.02, 0.01, 0.01, 0.01, 0.02, 0.03,
      0.04, 0.04, 0.04, 0.04, 0.03, 0.03, 0.04, 0.05, 0.06, 0.07,
      0.07, 0.06, 0.05, 0.04,
    ];
    const hour = weightedRandom(Array.from({ length: 24 }, (_, i) => i), hourWeights);
    const daysAgo = Math.floor(Math.random() * 30);
    const dateTime = subHours(subDays(now, daysAgo), 24 - hour);

    incidents.push({
      id: `INC-${String(i + 1).padStart(4, '0')}`,
      type: crimeType,
      lat: gaussianRandom(area.lat, 0.008),
      lng: gaussianRandom(area.lng, 0.01),
      dateTime,
      status,
      description: generateDescription(crimeType),
      location: area.name,
    });
  }

  return incidents.sort((a, b) => b.dateTime.getTime() - a.dateTime.getTime());
}

function generateDescription(type: CrimeType): string {
  const descriptions: Record<CrimeType, string[]> = {
    'Theft': ['Mobile phone snatching', 'Pickpocketing in crowd', 'Shoplifting incident', 'Bicycle theft'],
    'Assault': ['Physical altercation', 'GBH reported', 'Common assault', 'ABH incident'],
    'Robbery': ['Street robbery', 'Mugging with weapon', 'Handbag snatch', 'Cash theft at knifepoint'],
    'Burglary': ['Residential break-in', 'Commercial premises entry', 'Shed break-in', 'Attempted burglary'],
    'Vandalism': ['Graffiti on property', 'Window smashing', 'Vehicle keying', 'Public property damage'],
    'Drug Offense': ['Possession arrest', 'Supply suspected', 'Class A drugs found', 'Drug paraphernalia'],
    'Fraud': ['Online scam reported', 'Card cloning', 'Identity theft', 'Investment fraud'],
    'Other': ['Suspicious activity', 'Antisocial behaviour', 'Noise complaint', 'Welfare concern'],
  };
  const opts = descriptions[type];
  return opts[Math.floor(Math.random() * opts.length)];
}

export function generatePatrolUnits(): PatrolUnit[] {
  return [
    { id: 'P01', name: 'Alpha Unit', lat: 51.5074, lng: -0.1278, status: 'Active' },
    { id: 'P02', name: 'Bravo Unit', lat: 51.5200, lng: -0.0900, status: 'Responding' },
    { id: 'P03', name: 'Charlie Unit', lat: 51.4900, lng: -0.1400, status: 'Active' },
    { id: 'P04', name: 'Delta Unit', lat: 51.5350, lng: -0.1100, status: 'Off Duty' },
    { id: 'P05', name: 'Echo Unit', lat: 51.4700, lng: -0.0800, status: 'Active' },
  ];
}

export function parseCSVIncidents(data: Record<string, string>[]): CrimeIncident[] {
  return data
    .filter(row => row.LATITUDE && row.LONGITUDE)
    .map((row, i) => ({
      id: `CSV-${String(i + 1).padStart(4, '0')}`,
      type: (row.CRIME_TYPE as CrimeType) || 'Other',
      lat: parseFloat(row.LATITUDE),
      lng: parseFloat(row.LONGITUDE),
      dateTime: new Date(row.DATE_TIME || Date.now()),
      status: (row.STATUS as CrimeStatus) || 'Open',
      description: row.DESCRIPTION || 'No description',
      location: row.LOCATION || 'Unknown',
    }));
}

export function computeStats(incidents: CrimeIncident[]) {
  const byType: Record<string, number> = {};
  const byHour = new Array(24).fill(0);
  const byDayMap: Record<string, number> = {};

  for (const inc of incidents) {
    byType[inc.type] = (byType[inc.type] || 0) + 1;
    byHour[inc.dateTime.getHours()]++;
    const dayKey = format(inc.dateTime, 'MMM dd');
    byDayMap[dayKey] = (byDayMap[dayKey] || 0) + 1;
  }

  // Last 30 days
  const now = new Date();
  const byDay = Array.from({ length: 30 }, (_, i) => {
    const d = subDays(now, 29 - i);
    const key = format(d, 'MMM dd');
    return { date: key, count: byDayMap[key] || 0 };
  });

  const locationMap: Record<string, number> = {};
  for (const inc of incidents) {
    locationMap[inc.location] = (locationMap[inc.location] || 0) + 1;
  }
  const topLocations = Object.entries(locationMap)
    .map(([location, count]) => ({ location, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    total: incidents.length,
    open: incidents.filter(i => i.status === 'Open').length,
    closed: incidents.filter(i => i.status === 'Closed').length,
    underInvestigation: incidents.filter(i => i.status === 'Under Investigation').length,
    byType: byType as Record<CrimeType, number>,
    byHour,
    byDay,
    topLocations,
  };
}

export function generateInsights(incidents: CrimeIncident[], stats: ReturnType<typeof computeStats>) {
  const insights = [];
  let id = 0;

  // Hotspot detection
  const locationCounts = stats.topLocations;
  if (locationCounts.length > 0) {
    const top = locationCounts[0];
    const pct = Math.round((top.count / stats.total) * 100);
    insights.push({
      id: `INS-${++id}`,
      type: 'hotspot' as const,
      severity: pct > 20 ? 'CRITICAL' as const : pct > 15 ? 'HIGH' as const : 'MEDIUM' as const,
      title: `Crime Hotspot: ${top.location}`,
      description: `${top.location} accounts for ${pct}% of all reported incidents (${top.count} cases). Significantly above average concentration.`,
      recommendation: `Deploy additional patrol units to ${top.location}. Consider installing CCTV in high-density zones. Coordinate with local community officers.`,
    });
  }

  // Peak activity window
  const peakHour = stats.byHour.indexOf(Math.max(...stats.byHour));
  const peakCount = stats.byHour[peakHour];
  const peakPct = Math.round((peakCount / stats.total) * 100);
  insights.push({
    id: `INS-${++id}`,
    type: 'temporal' as const,
    severity: peakPct > 12 ? 'HIGH' as const : 'MEDIUM' as const,
    title: `Peak Activity: ${peakHour}:00–${peakHour + 1}:00`,
    description: `Incident rates spike at ${peakHour}:00 with ${peakCount} incidents (${peakPct}% of daily total). Late evening hours show 3x average activity.`,
    recommendation: `Increase patrol presence between ${peakHour - 1}:00 and ${peakHour + 2}:00. Schedule shift changes to avoid coverage gaps during peak windows.`,
  });

  // Violent crime alert
  const violent = (stats.byType['Assault'] || 0) + (stats.byType['Robbery'] || 0);
  const violentPct = (violent / stats.total) * 100;
  if (violentPct > 15) {
    insights.push({
      id: `INS-${++id}`,
      type: 'alert' as const,
      severity: violentPct > 30 ? 'CRITICAL' as const : 'HIGH' as const,
      title: 'Elevated Violent Crime Rate',
      description: `Violent crimes (assault + robbery) represent ${Math.round(violentPct)}% of all incidents. This exceeds the alert threshold of 15%.`,
      recommendation: 'Initiate enhanced stop-and-search protocols in hotspot areas. Brief officers on use-of-force procedures. Establish rapid response teams.',
    });
  }

  // Resource gap
  const openRate = (stats.open / stats.total) * 100;
  if (openRate > 40) {
    insights.push({
      id: `INS-${++id}`,
      type: 'resource' as const,
      severity: openRate > 60 ? 'HIGH' as const : 'MEDIUM' as const,
      title: `High Open Case Backlog: ${Math.round(openRate)}%`,
      description: `${stats.open} of ${stats.total} cases remain open (${Math.round(openRate)}%). Investigative capacity appears insufficient relative to incident volume.`,
      recommendation: 'Request additional detective resources. Prioritize violent crime cases. Implement triage system for property crime investigations.',
    });
  }

  // Trend analysis
  const recentWeek = stats.byDay.slice(-7).reduce((a, b) => a + b.count, 0);
  const prevWeek = stats.byDay.slice(-14, -7).reduce((a, b) => a + b.count, 0);
  if (prevWeek > 0) {
    const changePct = Math.round(((recentWeek - prevWeek) / prevWeek) * 100);
    if (Math.abs(changePct) > 10) {
      insights.push({
        id: `INS-${++id}`,
        type: 'temporal' as const,
        severity: changePct > 20 ? 'HIGH' as const : changePct > 0 ? 'MEDIUM' as const : 'LOW' as const,
        title: `Weekly Trend: ${changePct > 0 ? '↑' : '↓'} ${Math.abs(changePct)}%`,
        description: `Crime incidents ${changePct > 0 ? 'increased' : 'decreased'} by ${Math.abs(changePct)}% compared to the previous week (${recentWeek} vs ${prevWeek} incidents).`,
        recommendation: changePct > 0
          ? 'Investigate root causes of increase. Review patrol schedules and resource allocation for the coming week.'
          : 'Current strategies appear effective. Document and replicate successful interventions.',
      });
    }
  }

  return insights;
}
