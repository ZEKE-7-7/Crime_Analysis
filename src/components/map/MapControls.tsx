import { Layers, Flame, Radio, Filter } from 'lucide-react'
import { CrimeType } from '@/types'
import { CRIME_COLORS } from './MapView'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/store/appStore'

const CRIME_TYPES: (CrimeType | 'All')[] = ['All', 'Theft', 'Assault', 'Robbery', 'Burglary', 'Vandalism', 'Drug Offense', 'Fraud', 'Other']

interface MapControlsProps {
  showHeatmap: boolean
  showClusters: boolean
  showPatrols: boolean
  filterType: CrimeType | 'All'
  onToggleHeatmap: () => void
  onToggleClusters: () => void
  onTogglePatrols: () => void
  onFilterType: (type: CrimeType | 'All') => void
  incidentCount: number
}

export function MapControls({
  showHeatmap, showClusters, showPatrols,
  filterType, onToggleHeatmap, onToggleClusters,
  onTogglePatrols, onFilterType, incidentCount
}: MapControlsProps) {
  const { stats } = useAppStore()

  return (
    <>
      {/* Top left controls */}
      <div className="absolute top-4 left-4 z-[1000] space-y-2">
        {/* Layer controls */}
        <div className="glass rounded-xl p-3 space-y-2 min-w-[160px]">
          <div className="flex items-center gap-2 mb-1">
            <Layers size={12} className="text-sky-400" />
            <span className="text-[10px] font-mono text-slate-500 tracking-wider uppercase">Layers</span>
          </div>
          <ToggleRow
            label="Heatmap"
            icon={<Flame size={12} />}
            active={showHeatmap}
            color="text-orange-400"
            onClick={onToggleHeatmap}
          />
          <ToggleRow
            label="Clusters"
            icon={<Layers size={12} />}
            active={showClusters}
            color="text-sky-400"
            onClick={onToggleClusters}
          />
          <ToggleRow
            label="Patrols"
            icon={<Radio size={12} />}
            active={showPatrols}
            color="text-emerald-400"
            onClick={onTogglePatrols}
          />
        </div>

        {/* Filter */}
        <div className="glass rounded-xl p-3">
          <div className="flex items-center gap-2 mb-2">
            <Filter size={12} className="text-sky-400" />
            <span className="text-[10px] font-mono text-slate-500 tracking-wider uppercase">Filter Type</span>
          </div>
          <div className="space-y-1">
            {CRIME_TYPES.map(type => (
              <button
                key={type}
                onClick={() => onFilterType(type)}
                className={cn(
                  'w-full text-left text-xs px-2 py-1 rounded-md transition-all flex items-center gap-2',
                  filterType === type
                    ? 'bg-white/10 text-white'
                    : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
                )}
              >
                {type !== 'All' && (
                  <span
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ background: CRIME_COLORS[type as CrimeType] }}
                  />
                )}
                {type === 'All' && (
                  <span className="w-2 h-2 rounded-full flex-shrink-0 bg-slate-400" />
                )}
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Top right stats */}
      <div className="absolute top-4 right-4 z-[1000] space-y-2">
        <div className="glass rounded-xl px-4 py-3">
          <div className="text-2xl font-display font-bold text-white">{incidentCount}</div>
          <div className="text-[10px] text-slate-500 font-mono tracking-wider uppercase">
            {filterType === 'All' ? 'Total Incidents' : filterType}
          </div>
        </div>

        {stats && (
          <div className="glass rounded-xl p-3 space-y-2">
            <StatusDot color="#ef4444" label="Open" count={stats.open} />
            <StatusDot color="#10b981" label="Closed" count={stats.closed} />
            <StatusDot color="#f59e0b" label="Investigating" count={stats.underInvestigation} />
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="absolute bottom-8 left-4 z-[1000]">
        <div className="glass rounded-xl p-3">
          <div className="text-[10px] font-mono text-slate-500 tracking-wider uppercase mb-2">Crime Legend</div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            {Object.entries(CRIME_COLORS).map(([type, color]) => (
              <div key={type} className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ background: color }} />
                <span className="text-[10px] text-slate-400">{type}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

function ToggleRow({ label, icon, active, color, onClick }: {
  label: string; icon: React.ReactNode; active: boolean; color: string; onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between group"
    >
      <div className={cn('flex items-center gap-2 text-xs', active ? color : 'text-slate-500')}>
        {icon}
        {label}
      </div>
      <div className={cn(
        'w-8 h-4 rounded-full transition-all duration-200 relative',
        active ? 'bg-sky-500/30' : 'bg-white/10'
      )}>
        <div className={cn(
          'absolute top-0.5 w-3 h-3 rounded-full transition-all duration-200',
          active ? 'left-4 bg-sky-400' : 'left-0.5 bg-slate-500'
        )} />
      </div>
    </button>
  )
}

function StatusDot({ color, label, count }: { color: string; label: string; count: number }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
        <span className="text-[11px] text-slate-400">{label}</span>
      </div>
      <span className="text-[11px] font-mono text-slate-300">{count}</span>
    </div>
  )
}
