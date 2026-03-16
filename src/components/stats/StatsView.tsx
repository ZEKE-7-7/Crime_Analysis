import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend,
  AreaChart, Area
} from 'recharts'
import { useAppStore } from '@/store/appStore'
import { TrendingUp, TrendingDown, AlertCircle, Target, Clock, MapPin } from 'lucide-react'
import { CRIME_COLORS } from '../map/MapView'
import { CrimeType } from '@/types'
import { cn } from '@/lib/utils'

const CHART_COLORS = ['#0ea5e9', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#f97316', '#06b6d4', '#6b7280']

export function StatsView() {
  const { stats, incidents } = useAppStore()

  if (!stats) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center space-y-3">
          <AlertCircle size={40} className="mx-auto text-slate-600" />
          <p className="text-slate-500">No data loaded. Upload a CSV or load demo data.</p>
        </div>
      </div>
    )
  }

  const typeData = Object.entries(stats.byType)
    .map(([type, count]) => ({ type, count, color: CRIME_COLORS[type as CrimeType] || '#6b7280' }))
    .sort((a, b) => b.count - a.count)

  const hourData = stats.byHour.map((count, hour) => ({
    hour: `${hour.toString().padStart(2, '0')}:00`,
    count,
  }))

  const recentWeek = stats.byDay.slice(-7).reduce((a, b) => a + b.count, 0)
  const prevWeek = stats.byDay.slice(-14, -7).reduce((a, b) => a + b.count, 0)
  const weekChange = prevWeek > 0 ? Math.round(((recentWeek - prevWeek) / prevWeek) * 100) : 0

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-xl font-display font-bold text-white">Statistics Dashboard</h2>
          <p className="text-sm text-slate-500 mt-1">Comprehensive analysis of {stats.total} reported incidents</p>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-4 gap-3">
          <KpiCard
            label="Total Incidents"
            value={stats.total}
            icon={<Target size={16} />}
            color="text-sky-400"
            bg="bg-sky-500/10"
          />
          <KpiCard
            label="Open Cases"
            value={stats.open}
            icon={<AlertCircle size={16} />}
            color="text-red-400"
            bg="bg-red-500/10"
            sub={`${Math.round((stats.open / stats.total) * 100)}% of total`}
          />
          <KpiCard
            label="Closed Cases"
            value={stats.closed}
            icon={<TrendingDown size={16} />}
            color="text-emerald-400"
            bg="bg-emerald-500/10"
            sub={`${Math.round((stats.closed / stats.total) * 100)}% resolved`}
          />
          <KpiCard
            label="7-Day Trend"
            value={`${weekChange > 0 ? '+' : ''}${weekChange}%`}
            icon={weekChange > 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            color={weekChange > 5 ? 'text-red-400' : weekChange < -5 ? 'text-emerald-400' : 'text-amber-400'}
            bg={weekChange > 5 ? 'bg-red-500/10' : weekChange < -5 ? 'bg-emerald-500/10' : 'bg-amber-500/10'}
            sub="vs previous week"
          />
        </div>

        {/* Charts row 1 */}
        <div className="grid grid-cols-3 gap-4">
          {/* Crime type bar chart */}
          <div className="col-span-2 glass rounded-xl p-4">
            <div className="flex items-center gap-2 mb-4">
              <Target size={14} className="text-sky-400" />
              <h3 className="text-sm font-display font-semibold text-slate-200">Incidents by Type</h3>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={typeData} barSize={24}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="type" tick={{ fontSize: 10, fill: '#64748b' }} angle={-25} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#e2e8f0', fontSize: 12 }}
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {typeData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pie chart */}
          <div className="glass rounded-xl p-4">
            <div className="flex items-center gap-2 mb-4">
              <Target size={14} className="text-sky-400" />
              <h3 className="text-sm font-display font-semibold text-slate-200">Distribution</h3>
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie
                  data={typeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  dataKey="count"
                  paddingAngle={2}
                >
                  {typeData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#e2e8f0', fontSize: 11 }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1 mt-2">
              {typeData.slice(0, 4).map(({ type, count, color }) => (
                <div key={type} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ background: color }} />
                    <span className="text-slate-400">{type}</span>
                  </div>
                  <span className="text-slate-300 font-mono">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Hourly distribution */}
        <div className="glass rounded-xl p-4">
          <div className="flex items-center gap-2 mb-4">
            <Clock size={14} className="text-sky-400" />
            <h3 className="text-sm font-display font-semibold text-slate-200">24-Hour Activity Pattern</h3>
            <span className="ml-auto text-xs text-slate-500">Peak: {stats.byHour.indexOf(Math.max(...stats.byHour))}:00</span>
          </div>
          <ResponsiveContainer width="100%" height={140}>
            <AreaChart data={hourData}>
              <defs>
                <linearGradient id="hourGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="hour" tick={{ fontSize: 9, fill: '#64748b' }} interval={2} />
              <YAxis tick={{ fontSize: 9, fill: '#64748b' }} />
              <Tooltip
                contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#e2e8f0', fontSize: 11 }}
              />
              <Area type="monotone" dataKey="count" stroke="#0ea5e9" strokeWidth={2} fill="url(#hourGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* 30-day trend */}
        <div className="glass rounded-xl p-4">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={14} className="text-sky-400" />
            <h3 className="text-sm font-display font-semibold text-slate-200">30-Day Incident Trend</h3>
          </div>
          <ResponsiveContainer width="100%" height={140}>
            <LineChart data={stats.byDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="date" tick={{ fontSize: 9, fill: '#64748b' }} interval={4} />
              <YAxis tick={{ fontSize: 9, fill: '#64748b' }} />
              <Tooltip
                contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#e2e8f0', fontSize: 11 }}
              />
              <Line type="monotone" dataKey="count" stroke="#8b5cf6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Top locations */}
        <div className="glass rounded-xl p-4">
          <div className="flex items-center gap-2 mb-4">
            <MapPin size={14} className="text-sky-400" />
            <h3 className="text-sm font-display font-semibold text-slate-200">Top Crime Locations</h3>
          </div>
          <div className="space-y-2">
            {stats.topLocations.map(({ location, count }, i) => {
              const pct = Math.round((count / stats.total) * 100)
              return (
                <div key={location} className="flex items-center gap-3">
                  <span className="text-xs font-mono text-slate-600 w-4">{i + 1}</span>
                  <span className="text-sm text-slate-300 flex-1">{location}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-sky-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono text-slate-400 w-8 text-right">{count}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

function KpiCard({ label, value, icon, color, bg, sub }: {
  label: string; value: string | number; icon: React.ReactNode;
  color: string; bg: string; sub?: string
}) {
  return (
    <div className={cn('glass rounded-xl p-4 stat-card')}>
      <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center mb-3', bg)}>
        <span className={color}>{icon}</span>
      </div>
      <div className={cn('text-2xl font-display font-bold', color)}>{value}</div>
      <div className="text-xs text-slate-400 mt-1">{label}</div>
      {sub && <div className="text-[10px] text-slate-600 mt-0.5">{sub}</div>}
    </div>
  )
}
