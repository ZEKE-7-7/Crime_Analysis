import { Toaster } from 'sonner'
import { useAppStore } from '@/store/appStore'
import { Sidebar } from '@/components/layout/Sidebar'
import { UploadView } from '@/components/upload/UploadView'
import { MapView } from '@/components/map/MapView'
import { StatsView } from '@/components/stats/StatsView'
import { InsightsView } from '@/components/insights/InsightsView'
import { SettingsView } from '@/components/layout/SettingsView'

export default function App() {
  const { view } = useAppStore()

  return (
    <div className="flex h-screen overflow-hidden bg-[#080c14]">
      <Sidebar />
      <main className="flex-1 overflow-hidden relative">
        {view === 'upload' && <UploadView />}
        {view === 'map' && <MapView />}
        {view === 'stats' && <StatsView />}
        {view === 'insights' && <InsightsView />}
        {view === 'settings' && <SettingsView />}
      </main>
      <Toaster
        theme="dark"
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(15, 23, 42, 0.95)',
            border: '1px solid rgba(255,255,255,0.1)',
            color: '#e2e8f0',
            fontFamily: 'DM Sans, sans-serif',
          },
        }}
      />
    </div>
  )
}
