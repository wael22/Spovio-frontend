import { useMemo, useRef, useState, type MouseEvent } from "react"
import { Minus, Plus } from "lucide-react"
import { DAY_END, DAY_START, fmtDayLong, fmtTime, isCourtFree } from "@/lib/tournament/utils"
import type { Match } from "@/lib/tournament/types"
import { TimelineMatchCard } from "./TimelineMatchCard"
import { STATUS_STYLES } from "./shared"

const HOURS = Array.from({ length: (DAY_END - DAY_START) / 60 + 1 }, (_, i) => DAY_START / 60 + i)
const LEGEND = (["upcoming", "ready", "live", "done"] as const).map((s) => ({ status: s, ...STATUS_STYLES[s] }))
const BASE_HOUR_W = 160
const N_HOURS = (DAY_END - DAY_START) / 60
// Hauteur confortable d'une ligne terrain : c'est la PAGE qui scrolle verticalement,
// le calendrier ne scrolle qu'horizontalement (heures).
const ROW_H = 115

export function DayTimeline({ courts, matches, selectedDate, nowMin, zoom, onZoom, onOpenDetails, onOpenSlot }: {
  
    courts: string[]; matches: Match[]; selectedDate: string; nowMin: number | null; zoom: number;
  onZoom: (z: number) => void; onOpenDetails: (id: string) => void;
  onOpenSlot: (s: { date: string; court: string; start: number }) => void
}) {
  const [hover, setHover] = useState<{ court: string; start: number } | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const hourW = BASE_HOUR_W * zoom
  const totalW = N_HOURS * hourW
  const toX = (min: number) => ((min - DAY_START) / 60) * hourW

  const dayMatches = useMemo(() => matches.filter((m) => m.date === selectedDate), [matches, selectedDate])
const byCourt = useMemo(() => courts.map((court) => ({ court, items: dayMatches.filter((m) => m.court === court) })), [courts, dayMatches])
  const showNow = nowMin !== null && nowMin >= DAY_START && nowMin <= DAY_END
  const nowX = nowMin !== null ? toX(nowMin) : 0

  const slotFromEvent = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    return DAY_START + Math.floor(((e.clientX - rect.left) / hourW) * 2) * 30
  }
  const gridBg = { backgroundImage: `repeating-linear-gradient(to right, hsl(var(--ms-border) / .9) 0 1px, transparent 1px ${hourW}px), repeating-linear-gradient(to right, hsl(var(--ms-border) / .45) 0 1px, transparent 1px ${hourW / 2}px)` }

  return (
    <section className="flex shrink-0 flex-col overflow-hidden rounded-[20px] border border-ms-border bg-ms-card">
      <div className="flex h-[52px] shrink-0 items-center gap-2 border-b border-ms-border px-3 sm:gap-3 sm:px-5">
        <span className="hidden text-[11px] font-bold tracking-[0.14em] text-ms-cyan sm:inline">VUE JOURNÉE</span>
        <h2 className="truncate text-[13px] font-bold text-ms-text sm:text-[15px]">{fmtDayLong(selectedDate)}</h2>
        <span className="hidden text-[13px] text-ms-muted sm:inline">{`${dayMatches.length} match${dayMatches.length > 1 ? "s" : ""} planifié${dayMatches.length > 1 ? "s" : ""}`}</span>
        <div className="ml-auto flex items-center rounded-[10px] border border-ms-border bg-ms-bg">
          <button type="button" onClick={() => onZoom(zoom - 0.2)} disabled={zoom <= 0.4} className="flex size-8 items-center justify-center text-ms-sub transition hover:text-ms-text disabled:opacity-40"><Minus className="size-3.5" /></button>
          <span className="w-12 text-center font-mono text-xs text-ms-text">{`${Math.round(zoom * 100)}%`}</span>
          <button type="button" onClick={() => onZoom(zoom + 0.2)} disabled={zoom >= 3} className="flex size-8 items-center justify-center text-ms-sub transition hover:text-ms-text disabled:opacity-40"><Plus className="size-3.5" /></button>
        </div>
      </div>

      {/* scroll horizontal uniquement : la hauteur suit le contenu, la page scrolle */}
      <div ref={scrollRef} className="ms-scrollbar relative overflow-x-auto overflow-y-hidden">
        <div className="flex min-w-max flex-col">
          {/* en-tête heures */}
          <div className="flex shrink-0">
            <div className="sticky left-0 z-30 flex h-8 w-[104px] shrink-0 items-center border-b border-r border-ms-border bg-ms-card px-3 text-[10px] font-bold tracking-[0.14em] text-ms-muted sm:w-[140px] sm:px-4">TERRAINS</div>
            <div className="relative h-8 shrink-0 border-b border-ms-border bg-ms-card" style={{ width: totalW + 24 }}>
              {HOURS.map((h) => (<span key={h} className="absolute top-1/2 -translate-y-1/2 pl-1.5 font-mono text-[10px] text-ms-muted sm:text-[11px]" style={{ left: toX(h * 60) }}>{fmtTime((h % 24) * 60)}</span>))}
            </div>
          </div>

          {/* lignes terrains */}
          {byCourt.map(({ court, items }) => (
            <div key={court} className="flex" style={{ height: ROW_H }}>
              <div className="sticky left-0 z-10 flex w-[104px] shrink-0 flex-col justify-center border-b border-r border-ms-border bg-ms-card px-3 sm:w-[140px] sm:px-4">
                <span className="text-[12px] font-bold text-ms-text sm:text-[13px]">{court}</span>
                <span className="text-[11px] text-ms-muted sm:text-xs">{`${items.length} match${items.length > 1 ? "s" : ""}`}</span>
              </div>
              <div className="relative shrink-0 cursor-crosshair border-b border-ms-border" style={{ width: totalW + 24, ...gridBg }}
                onMouseMove={(e) => { if (e.target !== e.currentTarget) return setHover(null); const start = slotFromEvent(e); if (hover?.court !== court || hover.start !== start) setHover({ court, start }) }}
                onMouseLeave={() => setHover(null)}
                onClick={(e) => { if (e.target !== e.currentTarget) return; const start = slotFromEvent(e); if (start + 30 > DAY_END) return; onOpenSlot({ date: selectedDate, court, start }) }}>
                {hover?.court === court && isCourtFree(dayMatches, selectedDate, court, hover.start, 30) && (
                  <div aria-hidden className="pointer-events-none absolute top-2 bottom-2 flex items-center justify-center rounded-[14px] border border-dashed border-ms-cyan/50 bg-ms-cyan/5 text-ms-cyan" style={{ left: toX(hover.start) + 2, width: hourW / 2 - 4 }}><Plus className="size-4" /></div>
                )}
                {items.map((m) => (<TimelineMatchCard key={m.id} match={m} left={toX(m.start) + 3} width={(m.duration / 60) * hourW - 6} onOpen={onOpenDetails} />))}
                {showNow && (<div aria-hidden className="pointer-events-none absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 bg-ms-cyan/70 shadow-[0_0_10px_2px_rgba(34,211,238,.45)]" style={{ left: nowX }} />)}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex h-10 shrink-0 items-center gap-3 border-t border-ms-border px-3 text-[11px] text-ms-muted sm:gap-5 sm:px-5 sm:text-xs">
        <span className="hidden sm:inline">Cliquez sur un espace libre pour programmer un match</span>
        <ul className="ml-auto flex items-center gap-2.5 sm:gap-4">
          {LEGEND.map((l) => (<li key={l.status} className="flex items-center gap-1.5 text-ms-sub"><span aria-hidden className="size-3 rounded-[4px] border" style={{ borderColor: l.card.borderColor as string, background: l.card.background as string }} />{l.label}</li>))}
        </ul>
      </div>
    </section>
  )
}