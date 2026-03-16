import { Lightbulb, AlertTriangle, Clock, MapPin, TrendingUp, Users, ChevronRight, AlertCircle } from 'lucide-react'
import { useAppStore } from '@/store/appStore'
import { AIInsight, InsightSeverity, InsightType } from '@/types'
import { cn } from '@/lib/utils'
import { useState } from 'react'

const SEVERITY_CONFIG: Record<InsightSeverity, { label: string; class: string; dot: string }> = {
  LOW: { label: 'LOW', class: 'severity-low', dot: 'bg-emerald-400' },
  MEDIUM: { label: 'MEDIUM', class: 'severity-medium', dot: 'bg-amber-400' },
  HIGH: { label: 'HIGH', class: 'severity-high', dot: 'bg-orange-400' },
  CRITICAL: { label: 'CRITICAL', class: 'severity-critical', dot: 'bg-red-400 animate-pulse' },
}

const TYPE_ICONS: Record<InsightType, React.ComponentType<{ size?: number; className?: string }>> = {
  hotspot: MapPin,
  temporal: Clock,
  alert: AlertTriangle,
  resource: Users,
}

const TYPE_COLORS: Record<InsightType, string> = {
  hotspot: 'text-orange-400',
  temporal: 'text-sky-400',
  alert: 'text-red-400',
  resource: 'text-purple-400',
}

export function InsightsView() {
  const { insights } = useAppStore()
  const [expanded, setExpanded] = useState<string | null>(null)

  if (insights.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center space-y-3">
          <AlertCircle size={40} className="mx-auto text-slate-600" />
          <p className="text-slate-500">No insights available. Load data and run analysis first.</p>
        </div>
      </div>
    )
  }

  const critical = insights.filter(i => i.severity === 'CRITICAL')
  const high = insights.filter(i => i.severity === 'HIGH')
  const medium = insights.filter(i => i.severity === 'MEDIUM')
  const low = insights.filter(i => i.severity === 'LOW')

  const ordered = [...critical, ...high, ...medium, ...low]

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-display font-bold text-white">AI Insights Engine</h2>
            <p className="text-sm text-slate-500 mt-1">
              {insights.length} insights generated from pattern analysis
            </p>
          </div>
          <div className="flex gap-2">
            {critical.length > 0 && (
              <SeverityBadge count={critical.length} severity="CRITICAL" />
            )}
            {high.length > 0 && (
              <SeverityBadge count={high.length} severity="HIGH" />
            )}
          </div>
        </div>

        {/* Summary bar */}
        <div className="glass rounded-xl p-4 grid grid-cols-4 divide-x divide-white/5">
          <SummaryItem label="Critical" count={critical.length} color="text-red-400" />
          <SummaryItem label="High" count={high.length} color="text-orange-400" />
          <SummaryItem label="Medium" count={medium.length} color="text-amber-400" />
          <SummaryItem label="Low" count={low.length} color="text-emerald-400" />
        </div>

        {/* Insight cards */}
        <div className="space-y-3">
          {ordered.map(insight => (
            <InsightCard
              key={insight.id}
              insight={insight}
              isExpanded={expanded === insight.id}
              onToggle={() => setExpanded(expanded === insight.id ? null : insight.id)}
            />
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-white/[0.02] border border-white/[0.05]">
          <Lightbulb size={14} className="text-sky-400 flex-shrink-0" />
          <p className="text-xs text-slate-500">
            Insights are generated automatically from spatial clustering, temporal analysis, and statistical pattern detection. Re-upload data to refresh analysis.
          </p>
        </div>
      </div>
    </div>
  )
}

function InsightCard({ insight, isExpanded, onToggle }: {
  insight: AIInsight; isExpanded: boolean; onToggle: () => void
}) {
  const sev = SEVERITY_CONFIG[insight.severity]
  const Icon = TYPE_ICONS[insight.type]
  const iconColor = TYPE_COLORS[insight.type]

  return (
    <div
      className={cn(
        'glass rounded-xl overflow-hidden transition-all duration-200',
        insight.severity === 'CRITICAL' && 'border-red-500/20',
        insight.severity === 'HIGH' && 'border-orange-500/15',
      )}
    >
      <button
        onClick={onToggle}
        className="w-full flex items-start gap-4 p-4 text-left hover:bg-white/[0.02] transition-colors"
      >
        <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5',
          insight.type === 'hotspot' ? 'bg-orange-500/10' :
          insight.type === 'temporal' ? 'bg-sky-500/10' :
          insight.type === 'alert' ? 'bg-red-500/10' : 'bg-purple-500/10'
        )}>
          <Icon size={16} className={iconColor} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={cn('text-[10px] font-mono px-2 py-0.5 rounded-full', sev.class)}>
              {sev.label}
            </span>
            <span className="text-[10px] text-slate-500 capitalize">{insight.type}</span>
          </div>
          <div className="text-sm font-medium text-slate-200">{insight.title}</div>
          <div className="text-xs text-slate-500 mt-1 line-clamp-2">{insight.description}</div>
        </div>

        <ChevronRight
          size={16}
          className={cn('text-slate-600 flex-shrink-0 mt-1 transition-transform', isExpanded && 'rotate-90')}
        />
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 border-t border-white/[0.05] pt-4 space-y-3 animate-fade-up">
          <div>
            <div className="text-[10px] font-mono text-slate-600 uppercase tracking-wider mb-1">Analysis</div>
            <p className="text-sm text-slate-400 leading-relaxed">{insight.description}</p>
          </div>
          <div className="rounded-lg bg-sky-500/5 border border-sky-500/15 p-3">
            <div className="text-[10px] font-mono text-sky-500 uppercase tracking-wider mb-1">Recommendation</div>
            <p className="text-sm text-slate-300 leading-relaxed">{insight.recommendation}</p>
          </div>
        </div>
      )}
    </div>
  )
}

function SeverityBadge({ count, severity }: { count: number; severity: InsightSeverity }) {
  const config = SEVERITY_CONFIG[severity]
  return (
    <span className={cn('flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono', config.class)}>
      <span className={cn('w-1.5 h-1.5 rounded-full', config.dot)} />
      {count} {severity}
    </span>
  )
}

function SummaryItem({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <div className="flex flex-col items-center py-2 px-4">
      <span className={cn('text-2xl font-display font-bold', color)}>{count}</span>
      <span className="text-[10px] text-slate-500 mt-0.5">{label}</span>
    </div>
  )
}
