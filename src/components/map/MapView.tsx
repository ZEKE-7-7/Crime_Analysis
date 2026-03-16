import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet'
import { useAppStore } from '@/store/appStore'
import { CrimeIncident, CrimeType, PatrolUnit } from '@/types'
import { MapControls } from './MapControls'
import { IncidentPopup } from './IncidentPopup'
import { format } from 'date-fns'

// Color map for crime types
export const CRIME_COLORS: Record<CrimeType, string> = {
  'Theft': '#f59e0b',
  'Assault': '#ef4444',
  'Robbery': '#f97316',
  'Burglary': '#8b5cf6',
  'Vandalism': '#06b6d4',
  'Drug Offense': '#10b981',
  'Fraud': '#3b82f6',
  'Other': '#6b7280',
}

const PATROL_COLORS: Record<string, string> = {
  'Active': '#10b981',
  'Responding': '#f59e0b',
  'Off Duty': '#6b7280',
}

function createCrimeIcon(type: CrimeType, status: string) {
  const color = CRIME_COLORS[type] || '#6b7280'
  const opacity = status === 'Closed' ? 0.4 : 1
  return L.divIcon({
    className: '',
    html: `<div class="crime-marker" style="width:10px;height:10px;background:${color};opacity:${opacity};border-radius:50%;border:2px solid rgba(255,255,255,0.4);box-shadow:0 0 6px ${color}80;"></div>`,
    iconSize: [10, 10],
    iconAnchor: [5, 5],
  })
}

function createPatrolIcon(unit: PatrolUnit) {
  const color = PATROL_COLORS[unit.status] || '#6b7280'
  return L.divIcon({
    className: '',
    html: `<div style="width:14px;height:14px;background:${color};border-radius:50%;border:2px solid rgba(255,255,255,0.6);box-shadow:0 0 12px ${color}80;" class="patrol-marker"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  })
}

export function MapView() {
  const { incidents, patrolUnits } = useAppStore()
  const mapRef = useRef<L.Map | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const clusterGroupRef = useRef<L.FeatureGroup | null>(null)
  const heatLayerRef = useRef<L.Layer | null>(null)
  const patrolLayerRef = useRef<L.LayerGroup | null>(null)

  const [showHeatmap, setShowHeatmap] = useState(true)
  const [showClusters, setShowClusters] = useState(true)
  const [showPatrols, setShowPatrols] = useState(true)
  const [filterType, setFilterType] = useState<CrimeType | 'All'>('All')
  const [selectedIncident, setSelectedIncident] = useState<CrimeIncident | null>(null)

  // Initialize map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = L.map(containerRef.current, {
      center: [51.505, -0.09],
      zoom: 11,
      zoomControl: true,
      attributionControl: false,
    })

    // Dark basemap
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
    }).addTo(map)

    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  // Update markers when incidents change
  useEffect(() => {
    const map = mapRef.current
    if (!map || incidents.length === 0) return

    // Remove existing layers
    if (clusterGroupRef.current) map.removeLayer(clusterGroupRef.current)
    if (heatLayerRef.current) map.removeLayer(heatLayerRef.current)

    const filtered = filterType === 'All' ? incidents : incidents.filter(i => i.type === filterType)

    // Cluster group
    // @ts-ignore
    const MarkerClusterGroup = (window as any).L?.MarkerClusterGroup
    let clusterGroup: L.FeatureGroup

    if (typeof (L as any).markerClusterGroup === 'function') {
      clusterGroup = (L as any).markerClusterGroup({
        maxClusterRadius: 50,
        spiderfyOnMaxZoom: true,
        showCoverageOnHover: false,
        zoomToBoundsOnClick: true,
      })
    } else {
      clusterGroup = L.featureGroup()
    }

    filtered.forEach(incident => {
      const marker = L.marker([incident.lat, incident.lng], {
        icon: createCrimeIcon(incident.type, incident.status),
      })

      marker.bindPopup(`
        <div style="font-family:'DM Sans',sans-serif;min-width:200px;color:#e2e8f0;background:#0f172a;padding:0;">
          <div style="background:${CRIME_COLORS[incident.type]}22;border-bottom:1px solid ${CRIME_COLORS[incident.type]}33;padding:10px 12px;">
            <div style="color:${CRIME_COLORS[incident.type]};font-weight:600;font-size:13px;">${incident.type}</div>
            <div style="color:#94a3b8;font-size:11px;margin-top:2px;">${incident.id}</div>
          </div>
          <div style="padding:10px 12px;space-y:4px;">
            <div style="font-size:12px;margin-bottom:4px;">${incident.description}</div>
            <div style="color:#64748b;font-size:11px;">${incident.location}</div>
            <div style="color:#64748b;font-size:11px;margin-top:4px;">${format(incident.dateTime, 'dd MMM yyyy, HH:mm')}</div>
            <div style="margin-top:6px;">
              <span style="font-size:10px;padding:2px 8px;border-radius:12px;
                background:${incident.status === 'Open' ? '#ef444420' : incident.status === 'Closed' ? '#10b98120' : '#f59e0b20'};
                color:${incident.status === 'Open' ? '#f87171' : incident.status === 'Closed' ? '#34d399' : '#fbbf24'};
                border:1px solid ${incident.status === 'Open' ? '#ef444440' : incident.status === 'Closed' ? '#10b98140' : '#f59e0b40'};">
                ${incident.status}
              </span>
            </div>
          </div>
        </div>
      `, {
        className: 'dark-popup',
        maxWidth: 250,
      })

      clusterGroup.addLayer(marker)
    })

    if (showClusters) {
      clusterGroup.addTo(map)
    }
    clusterGroupRef.current = clusterGroup

    // Heatmap
    if (showHeatmap && typeof (L as any).heatLayer === 'function') {
      const heatData = filtered.map(i => [i.lat, i.lng, 0.6] as [number, number, number])
      const heat = (L as any).heatLayer(heatData, {
        radius: 25,
        blur: 20,
        maxZoom: 17,
        gradient: { 0.1: '#22c55e', 0.4: '#f59e0b', 0.6: '#f97316', 0.8: '#ef4444', 1.0: '#dc2626' },
        max: 1.0,
        minOpacity: 0.3,
      })
      heat.addTo(map)
      heatLayerRef.current = heat
    }

    // Fit bounds
    if (filtered.length > 0) {
      const bounds = L.latLngBounds(filtered.map(i => [i.lat, i.lng]))
      map.fitBounds(bounds, { padding: [40, 40] })
    }
  }, [incidents, filterType, showClusters, showHeatmap])

  // Patrol units
  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    if (patrolLayerRef.current) map.removeLayer(patrolLayerRef.current)

    if (showPatrols) {
      const layer = L.layerGroup()
      patrolUnits.forEach(unit => {
        const marker = L.marker([unit.lat, unit.lng], { icon: createPatrolIcon(unit) })
        marker.bindTooltip(`
          <div style="font-family:'DM Sans',sans-serif;font-size:11px;color:#e2e8f0;background:#0f172a;border:1px solid rgba(255,255,255,0.1);padding:4px 8px;border-radius:4px;">
            <strong>${unit.name}</strong><br/>
            <span style="color:${PATROL_COLORS[unit.status]}">${unit.status}</span>
          </div>
        `, { className: 'dark-tooltip', direction: 'top', permanent: false })
        layer.addLayer(marker)
      })
      layer.addTo(map)
      patrolLayerRef.current = layer
    }
  }, [patrolUnits, showPatrols])

  // Toggle heatmap/clusters when toggle changes
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (heatLayerRef.current) {
      showHeatmap ? map.addLayer(heatLayerRef.current) : map.removeLayer(heatLayerRef.current)
    }
  }, [showHeatmap])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (clusterGroupRef.current) {
      showClusters ? map.addLayer(clusterGroupRef.current) : map.removeLayer(clusterGroupRef.current)
    }
  }, [showClusters])

  return (
    <div className="relative h-full w-full">
      {/* Custom popup styles */}
      <style>{`
        .dark-popup .leaflet-popup-content-wrapper {
          background: #0f172a;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 10px;
          padding: 0;
          overflow: hidden;
          box-shadow: 0 20px 60px rgba(0,0,0,0.6);
        }
        .dark-popup .leaflet-popup-tip {
          background: #0f172a;
        }
        .dark-popup .leaflet-popup-content {
          margin: 0;
          color: #e2e8f0;
        }
        .dark-popup .leaflet-popup-close-button {
          color: #64748b !important;
          top: 6px !important;
          right: 8px !important;
        }
        .dark-tooltip {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
        }
        .dark-tooltip::before {
          display: none !important;
        }
      `}</style>

      <div ref={containerRef} className="absolute inset-0 z-0" />
      
      <MapControls
        showHeatmap={showHeatmap}
        showClusters={showClusters}
        showPatrols={showPatrols}
        filterType={filterType}
        onToggleHeatmap={() => setShowHeatmap(!showHeatmap)}
        onToggleClusters={() => setShowClusters(!showClusters)}
        onTogglePatrols={() => setShowPatrols(!showPatrols)}
        onFilterType={setFilterType}
        incidentCount={incidents.filter(i => filterType === 'All' || i.type === filterType).length}
      />
    </div>
  )
}
