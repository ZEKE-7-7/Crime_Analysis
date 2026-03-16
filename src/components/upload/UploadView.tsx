import { useCallback, useState, useRef } from 'react'
import { Upload, FileText, Play, Zap, AlertCircle, CheckCircle2, Database } from 'lucide-react'
import { toast } from 'sonner'
import Papa from 'papaparse'
import { useAppStore } from '@/store/appStore'
import { parseCSVIncidents } from '@/utils/dataUtils'
import { cn } from '@/lib/utils'

export function UploadView() {
  const { setIncidents, runAnalysis, loadDemoData, isLoading, incidents } = useAppStore()
  const [isDragging, setIsDragging] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)
  const [fileReady, setFileReady] = useState(false)
  const [parseError, setParseError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const processFile = useCallback((file: File) => {
    setParseError(null)
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const data = results.data as Record<string, string>[]
          if (!data[0]?.LATITUDE && !data[0]?.LONGITUDE) {
            setParseError('CSV must have LATITUDE and LONGITUDE columns')
            return
          }
          const incidents = parseCSVIncidents(data)
          setIncidents(incidents)
          setFileName(file.name)
          setFileReady(true)
          toast.success(`Loaded ${incidents.length} incidents from ${file.name}`)
        } catch {
          setParseError('Failed to parse CSV file')
        }
      },
      error: () => setParseError('Failed to read file'),
    })
  }, [setIncidents])

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file?.name.endsWith('.csv')) processFile(file)
    else toast.error('Please upload a .csv file')
  }, [processFile])

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) processFile(file)
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="min-h-full flex flex-col items-center justify-center p-8 relative">
        {/* Background grid */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(14,165,233,1) 1px, transparent 1px), linear-gradient(90deg, rgba(14,165,233,1) 1px, transparent 1px)`,
            backgroundSize: '40px 40px'
          }}
        />

        <div className="relative z-10 w-full max-w-2xl space-y-6 animate-fade-up">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-mono tracking-wider mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
              INTELLIGENCE SYSTEM READY
            </div>
            <h1 className="text-3xl font-display font-bold text-white tracking-tight">
              Crime Analysis Engine
            </h1>
            <p className="text-slate-400 text-sm leading-relaxed">
              Upload incident data or load the London demo dataset to begin spatial analysis
            </p>
          </div>

          {/* Drop zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            className={cn(
              'relative cursor-pointer rounded-xl border-2 border-dashed p-10 text-center transition-all duration-200',
              isDragging
                ? 'drop-zone-active'
                : fileReady
                  ? 'border-emerald-500/30 bg-emerald-500/5'
                  : 'border-white/10 bg-white/[0.02] hover:border-sky-500/30 hover:bg-sky-500/5'
            )}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={onFileChange}
            />
            {fileReady ? (
              <div className="space-y-3">
                <CheckCircle2 size={40} className="mx-auto text-emerald-400" />
                <div>
                  <div className="text-white font-medium">{fileName}</div>
                  <div className="text-slate-400 text-sm">{incidents.length} incidents ready for analysis</div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <Upload size={40} className="mx-auto text-slate-500" />
                <div>
                  <div className="text-slate-300 font-medium">Drop CSV file here</div>
                  <div className="text-slate-500 text-sm mt-1">or click to browse</div>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 text-slate-500 text-xs">
                  <FileText size={11} />
                  Supports: LATITUDE, LONGITUDE, CRIME_TYPE, DATE_TIME, STATUS
                </div>
              </div>
            )}
          </div>

          {parseError && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              <AlertCircle size={16} />
              {parseError}
            </div>
          )}

          {/* Actions */}
          <div className="grid grid-cols-2 gap-3">
            {fileReady ? (
              <button
                onClick={runAnalysis}
                disabled={isLoading}
                className="col-span-2 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Play size={16} />
                    Run Analysis
                  </>
                )}
              </button>
            ) : (
              <>
                <button
                  onClick={() => inputRef.current?.click()}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-white/10 hover:border-sky-500/30 text-slate-300 hover:text-white text-sm font-medium transition-all duration-200"
                >
                  <Upload size={15} />
                  Upload CSV
                </button>
                <button
                  onClick={loadDemoData}
                  disabled={isLoading}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-sky-500/10 border border-sky-500/20 hover:bg-sky-500/20 text-sky-400 hover:text-sky-300 text-sm font-medium transition-all duration-200 disabled:opacity-50"
                >
                  {isLoading ? (
                    <span className="w-4 h-4 border-2 border-sky-400/30 border-t-sky-400 rounded-full animate-spin" />
                  ) : (
                    <Database size={15} />
                  )}
                  Load Demo Data
                </button>
              </>
            )}
          </div>

          {/* CSV schema hint */}
          <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-4">
            <div className="flex items-center gap-2 mb-3">
              <Zap size={13} className="text-amber-400" />
              <span className="text-xs font-mono text-slate-500 tracking-wider uppercase">Required CSV Schema</span>
            </div>
            <div className="font-mono text-xs text-slate-400 space-y-1">
              <div><span className="text-sky-400">LATITUDE</span><span className="text-slate-600">,</span> <span className="text-sky-400">LONGITUDE</span><span className="text-slate-600">,</span> <span className="text-amber-400">CRIME_TYPE</span><span className="text-slate-600">,</span></div>
              <div><span className="text-emerald-400">DATE_TIME</span><span className="text-slate-600">,</span> <span className="text-purple-400">STATUS</span></div>
            </div>
            <div className="mt-2 text-[11px] text-slate-600">
              CRIME_TYPE: Theft | Assault | Robbery | Burglary | Vandalism | Drug Offense | Fraud | Other
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
