import type { ButtonHTMLAttributes, CSSProperties } from "react"
import { cn } from "@/lib/utils"
import type { Match, MatchStatus, Phase, Player } from "@/lib/tournament/types"
import { initials } from "@/lib/tournament/utils"

export const STATUS_STYLES: Record<MatchStatus, { card: CSSProperties; label: string }> = {
  done:     { card: { borderColor: "#22C55E", background: "rgba(34,197,94,.07)" }, label: "Terminé" },
  live:     { card: { borderColor: "#8B5CF6", background: "rgba(139,92,246,.09)", boxShadow: "0 0 0 1px rgba(139,92,246,.25), 0 0 24px rgba(139,92,246,.35)" }, label: "En cours" },
  ready:    { card: { borderColor: "#F59E0B", background: "rgba(245,158,11,.07)" }, label: "Prêt à lancer" },
  upcoming: { card: { borderColor: "#475569", background: "hsl(var(--ms-card))" }, label: "À venir" },
}
export const TEAM_COLORS = { A: "#22D3EE", B: "#F59E0B" } as const

export function GradientButton({ className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={cn("inline-flex h-11 items-center justify-center gap-2 rounded-[12px] bg-gradient-to-r from-ms-sky to-ms-cyan px-4 text-sm font-bold text-white shadow-[0_8px_24px_-8px_rgba(34,211,238,.55)] transition hover:brightness-110 disabled:opacity-50", className)} {...props} />
}

export function PhaseBadge({ phase, className }: { phase: Phase; className?: string }) {
  return <span className={cn("inline-flex h-5 shrink-0 items-center rounded-md border border-ms-cyan/35 px-1.5 text-[10px] font-semibold whitespace-nowrap text-ms-cyan", className)}>{phase}</span>
}

export function StatusPill({ match }: { match: Match }) {
  if (match.status === "live") {
    return <span className="inline-flex h-5 shrink-0 items-center gap-1.5 rounded-full bg-ms-red/15 px-2 text-[10px] font-semibold whitespace-nowrap text-[#F87171] ring-1 ring-ms-red/40">
      <span className="size-1.5 animate-pulse rounded-full bg-ms-red" aria-hidden />En cours
    </span>
  }
  const tone = { done: "bg-ms-green/12 text-[#4ADE80] ring-ms-green/35", ready: "bg-ms-amber/12 text-[#FBBF24] ring-ms-amber/40", upcoming: "bg-ms-slate/20 text-ms-sub ring-ms-slate/50" }[match.status]
  return <span className={cn("inline-flex h-5 shrink-0 items-center rounded-full px-2 text-[10px] font-semibold whitespace-nowrap ring-1", tone)}>{STATUS_STYLES[match.status].label}</span>
}

export function Avatar({ player, side, size = 20 }: { player: Pick<Player, "firstName" | "lastName">; side: "A" | "B"; size?: number }) {
  const color = TEAM_COLORS[side]
  return <span aria-hidden className="inline-flex shrink-0 items-center justify-center rounded-full font-bold"
    style={{ width: size, height: size, fontSize: Math.max(8, Math.round(size * 0.38)), color,
      background: side === "A" ? "rgba(34,211,238,.14)" : "rgba(245,158,11,.14)",
      boxShadow: `inset 0 0 0 1px ${side === "A" ? "rgba(34,211,238,.35)" : "rgba(245,158,11,.35)"}` }}>
    {initials(player)}
  </span>
}
