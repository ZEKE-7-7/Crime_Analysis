import { Settings, Shield, Database, Map, Bell, Palette } from 'lucide-react'
import { useAppStore } from '@/store/appStore'
import { toast } from 'sonner'

export function SettingsView() {
  const { dataSource, stats, incidents } = useAppStore()

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-6 space-y-6 max-w-2xl">
        <div>
          <h2 className="text-xl font-display font-bold text-white">Settings</h2>
          <p className="text-sm text-slate-500 mt-1">System configuration and data management</p>
        </div>

        {/* Data status */}
        <Section icon={<Database size={15} />} title="Data Source">
          <div className="space-y-3">
            <Row label="Source Type" value={dataSource === 'demo' ? 'Demo Dataset (London)' : dataSource === 'csv' ? 'CSV Upload' : 'No data loaded'} />
            <Row label="Total Records" value={incidents.length > 0 ? `${incidents.length} incidents` : '—'} />
            <Row label="Date Range" value={
              incidents.length > 0
                ? `${new Date(Math.min(...incidents.map(i => i.dateTime.getTime()))).toLocaleDateString()} — ${new Date(Math.max(...incidents.map(i => i.dateTime.getTime()))).toLocaleDateString()}`
                : '—'
            } />
            {stats && <Row label="Open Rate" value={`${Math.round((stats.open / stats.total) * 100)}%`} />}
          </div>
        </Section>

        {/* Map settings */}
        <Section icon={<Map size={15} />} title="Map Configuration">
          <div className="space-y-3">
            <Row label="Basemap" value="CartoDB Dark Matter" />
            <Row label="Cluster Radius" value="50px" />
            <Row label="Heatmap Gradient" value="Green → Amber → Orange → Red" />
            <Row label="Max Zoom" value="19" />
          </div>
        </Section>

        {/* System info */}
        <Section icon={<Shield size={15} />} title="System">
          <div className="space-y-3">
            <Row label="Version" value="1.0.0" />
            <Row label="Analysis Engine" value="Statistical Pattern Detection v2" />
            <Row label="Map Provider" value="Leaflet 1.9.4 + CartoDB" />
            <Row label="Charts" value="Recharts 2.x" />
          </div>
        </Section>

        {/* Danger zone */}
        <Section icon={<Bell size={15} />} title="Actions">
          <div className="space-y-3">
            <button
              onClick={() => {
                toast.success('Analysis refreshed')
                const { runAnalysis } = useAppStore.getState()
                if (incidents.length > 0) runAnalysis()
              }}
              className="px-4 py-2 rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-400 text-sm hover:bg-sky-500/20 transition-colors"
            >
              Refresh Analysis
            </button>
            <button
              onClick={() => {
                useAppStore.setState({ incidents: [], stats: null, insights: [], dataSource: 'none', view: 'upload' })
                toast.info('Data cleared')
              }}
              className="ml-2 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm hover:bg-red-500/20 transition-colors"
            >
              Clear All Data
            </button>
          </div>
        </Section>
      </div>
    </div>
  )
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="glass rounded-xl p-4">
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/[0.05]">
        <span className="text-sky-400">{icon}</span>
        <h3 className="text-sm font-display font-semibold text-slate-200">{title}</h3>
      </div>
      {children}
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="text-sm text-slate-300 font-mono text-right max-w-xs">{value}</span>
    </div>
  )
}
