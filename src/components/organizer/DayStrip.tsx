import { useEffect, useMemo, useRef } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { fmtDayShort } from "@/lib/tournament/utils"

const pad = (n: number) => String(n).padStart(2, "0")
// date locale (pas UTC) au format YYYY-MM-DD
export const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const addDays = (iso: string, n: number) => { const [y, m, d] = iso.split("-").map(Number); return toISODate(new Date(y, m - 1, d + n)) }

export function DayStrip({ selectedDate, onSelect, matchDates, daysAhead = 60 }: {
  selectedDate: string; onSelect: (d: string) => void; matchDates: string[]; daysAhead?: number
}) {
  const today = toISODate(new Date())
  const scrollRef = useRef<HTMLDivElement>(null)
  const withMatch = useMemo(() => new Set(matchDates), [matchDates])

  const days = useMemo(() => {
    const all = [today, selectedDate, ...matchDates].sort()
    const start = all[0]
    const end = [addDays(today, daysAhead), ...all].sort()[all.length]
    const out: string[] = []
    for (let d = start; d <= end; d = addDays(d, 1)) out.push(d)
    return out
  }, [today, selectedDate, matchDates, daysAhead])

  // recentre le jour sélectionné (sans faire bouger la page)
  useEffect(() => {
    const box = scrollRef.current
    const el = box?.querySelector<HTMLElement>(`[data-day="${selectedDate}"]`)
    if (box && el) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" })
  }, [selectedDate])

  const scrollBy = (dir: -1 | 1) => scrollRef.current?.scrollBy({ left: dir * scrollRef.current.clientWidth * 0.7, behavior: "smooth" })
  const arrow = "flex size-9 shrink-0 items-center justify-center rounded-[10px] text-ms-sub transition hover:bg-ms-card hover:text-ms-text"

  return (
    <div className="flex min-w-0 flex-1 items-center gap-1">
      <button type="button" aria-label="Jours précédents" onClick={() => scrollBy(-1)} className={arrow}><ChevronLeft className="size-4" /></button>
      <div ref={scrollRef} className="ms-scrollbar relative flex min-w-0 flex-1 items-center gap-1 overflow-x-auto pb-1">
        {days.map((d) => {
          const selected = d === selectedDate
          return (
            <button key={d} data-day={d} type="button" onClick={() => onSelect(d)}
              className={cn("relative h-9 shrink-0 whitespace-nowrap rounded-[10px] px-3.5 text-[13px] font-semibold transition",
                selected ? "bg-ms-cyan/15 text-ms-cyan"
                  : d === today ? "text-ms-text ring-1 ring-inset ring-ms-border hover:bg-ms-card"
                  : "text-ms-sub hover:bg-ms-card hover:text-ms-text")}>
              {fmtDayShort(d)}
              {withMatch.has(d) && <span aria-hidden className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-ms-cyan" />}
            </button>
          )
        })}
      </div>
      <button type="button" aria-label="Jours suivants" onClick={() => scrollBy(1)} className={arrow}><ChevronRight className="size-4" /></button>
    </div>
  )
}