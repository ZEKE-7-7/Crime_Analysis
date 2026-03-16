import { useState } from 'react'
import {
  Shield, Map, BarChart3, Lightbulb, Upload,
  Settings, ChevronLeft, ChevronRight, Radio,
  AlertTriangle, Activity
} from 'lucide-react'
import { useAppStore } from '@/store/appStore'
import { AppView } from '@/types'
import { cn } from '@/lib/utils'

const NAV_ITEMS: { id: AppView; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }[] = [
  { id: 'upload', label: 'Data Upload', icon: Upload },
  { id: 'map', label: 'Spatial Map', icon: Map },
  { id: 'stats', label: 'Statistics', icon: BarChart3 },
  { id: 'insights', label: 'AI Insights', icon: Lightbulb },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export function Sidebar() {
  const { view, setView, stats, insights, dataSource } = useAppStore()
  const [collapsed, setCollapsed] = useState(false)

  const criticalCount = insights.filter(i => i.severity === 'CRITICAL').length
  const highCount = insights.filter(i => i.severity === 'HIGH').length

  return (
    <aside
      className={cn(
        'flex flex-col h-full border-r border-white/[0.06] bg-[#0a0f1e] transition-all duration-300 relative z-10',
        collapsed ? 'w-16' : 'w-60'
      )}
    >
      {/* Logo */}
      <div className={cn('px-4 py-5 border-b border-white/[0.06]', collapsed && 'px-3')}>
        <div className={cn('flex items-center gap-3', collapsed && 'justify-center')}>
          <div className="w-8 h-8 rounded-lg bg-sky-500/20 border border-sky-500/30 flex items-center justify-center flex-shrink-0">
            <Shield size={16} className="text-sky-400" />
          </div>
          {!collapsed && (
            <div>
              <div className="font-display font-700 text-sm text-white tracking-wide">CRIMEOPS</div>
              <div className="text-[10px] text-slate-500 font-mono tracking-widest">INTELLIGENCE</div>
            </div>
          )}
        </div>
      </div>

      {/* Status indicator */}
      {!collapsed && dataSource !== 'none' && (
        <div className="mx-3 mt-3 px-3 py-2 rounded-lg bg-emerald-500/8 border border-emerald-500/15">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] text-emerald-400 font-mono tracking-wider uppercase">
              {dataSource === 'demo' ? 'Demo Data Live' : 'CSV Loaded'}
            </span>
          </div>
          {stats && (
            <div className="text-[11px] text-slate-400 mt-0.5">{stats.total} incidents</div>
          )}
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-2 py-3 space-y-0.5">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = view === id
          const badge = id === 'insights' && (criticalCount + highCount) > 0
            ? criticalCount + highCount
            : null

          return (
            <button
              key={id}
              onClick={() => setView(id)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 nav-item relative',
                isActive
                  ? 'bg-sky-500/10 border-l-2 border-sky-400 text-sky-300 font-medium'
                  : 'text-slate-400 hover:text-slate-200',
                collapsed && 'justify-center px-2'
              )}
            >
              <Icon size={16} className={cn(isActive ? 'text-sky-400' : '')} />
              {!collapsed && <span>{label}</span>}
              {!collapsed && badge && (
                <span className="ml-auto bg-red-500/20 text-red-400 text-[10px] font-mono px-1.5 py-0.5 rounded-full border border-red-500/20">
                  {badge}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Live stats */}
      {!collapsed && stats && (
        <div className="mx-3 mb-3 p-3 rounded-lg glass space-y-2">
          <div className="flex items-center gap-2 mb-1">
            <Activity size={11} className="text-sky-400" />
            <span className="text-[10px] font-mono text-slate-500 tracking-wider uppercase">Live Feed</span>
          </div>
          <StatRow label="Open Cases" value={stats.open} color="text-red-400" />
          <StatRow label="Closed" value={stats.closed} color="text-emerald-400" />
          <StatRow label="Investigating" value={stats.underInvestigation} color="text-amber-400" />
        </div>
      )}

      {/* Patrol status */}
      {!collapsed && (
        <div className="mx-3 mb-3 p-3 rounded-lg glass">
          <div className="flex items-center gap-2 mb-2">
            <Radio size={11} className="text-sky-400" />
            <span className="text-[10px] font-mono text-slate-500 tracking-wider uppercase">Patrol Units</span>
          </div>
          <div className="flex gap-3">
            <span className="text-[10px] text-emerald-400">● 3 Active</span>
            <span className="text-[10px] text-amber-400">● 1 Resp.</span>
            <span className="text-[10px] text-slate-500">● 1 Off</span>
          </div>
        </div>
      )}

      {/* Collapse button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-[#0a0f1e] border border-white/10 flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors z-20"
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>

      {/* Version */}
      {!collapsed && (
        <div className="px-4 py-3 border-t border-white/[0.06]">
          <div className="text-[10px] text-slate-600 font-mono">v1.0.0 · CLASSIFIED</div>
        </div>
      )}
    </aside>
  )
}

function StatRow({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-[11px] text-slate-500">{label}</span>
      <span className={cn('text-[11px] font-mono font-semibold', color)}>{value}</span>
    </div>
  )
}
