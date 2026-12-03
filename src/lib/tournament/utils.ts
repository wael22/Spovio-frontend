import type { Match, Phase, Player, SetScore } from "./types"

export const DAY_START = 8 * 60
export const DAY_END = 24 * 60
export const BASE_HOUR_WIDTH = 230

export const COURTS = ["COURT 01", "COURT 02", "COURT 03", "COURT 04"]
export const PHASES: Phase[] = ["Poules", "Huitième de finale", "Quart de finale", "Demi-finale", "Finale"]
export const DURATIONS = [60, 90, 120]
export const TOURNAMENT_DAYS = ["2026-11-28", "2026-11-29"]

const DOW_SHORT = ["Dim.", "Lun.", "Mar.", "Mer.", "Jeu.", "Ven.", "Sam."]
const DOW_LONG = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"]
const MONTHS = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"]
const MONTHS_SHORT = ["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."]

const pad = (n: number) => String(n).padStart(2, "0")

export const fmtTime = (min: number) => `${pad(Math.floor(min / 60))}:${pad(Math.floor(min) % 60)}`
export const fmtDuration = (min: number) => {
  const h = Math.floor(min / 60), m = min % 60
  if (h === 0) return `${m} min`
  return m ? `${h}h${pad(m)}` : `${h}h`
}
export const fmtElapsed = (sec: number) => {
  const s = Math.max(0, Math.floor(sec)); return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`
}

const parseDate = (iso: string) => new Date(`${iso}T00:00:00Z`)
export function addDays(iso: string, n: number) {
  const d = parseDate(iso); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10)
}
export function dayParts(iso: string) {
  const d = parseDate(iso)
  return {
    dowShort: DOW_SHORT[d.getUTCDay()], dowLong: DOW_LONG[d.getUTCDay()],
    day: d.getUTCDate(), month: MONTHS[d.getUTCMonth()], monthShort: MONTHS_SHORT[d.getUTCMonth()],
    year: d.getUTCFullYear(),
  }
}
export const fmtDayShort = (iso: string) => { const p = dayParts(iso); return `${p.dowShort} ${p.day} ${p.monthShort}` }
export const fmtDayLong = (iso: string) => { const p = dayParts(iso); return `${p.dowLong} ${p.day} ${p.month}` }

export const initials = (p: Pick<Player, "firstName" | "lastName">) =>
  `${p.firstName.charAt(0)}${p.lastName.charAt(0)}`.toUpperCase()
export const fullName = (p: Pick<Player, "firstName" | "lastName">) => `${p.firstName} ${p.lastName}`
export const fmtPhone = (digits: string) => {
  const d = digits.replace(/\D/g, ""); return `+216 ${d.slice(0,2)} ${d.slice(2,5)} ${d.slice(5,8)}`.trim()
}
export const fmtScore = (sets: SetScore[]) => sets.map(([a, b]) => `${a}-${b}`).join(" · ")

export const overlaps = (aS: number, aD: number, bS: number, bD: number) => aS < bS + bD && bS < aS + aD
/** Fin réelle d'occupation du terrain (même règle que le backend) :
 *  match terminé => libre dès la fin réelle de l'enregistrement (ou tout de suite s'il n'a pas été enregistré) ;
 *  sinon => début + durée prévue (prolongations comprises). Un match annulé n'est pas dans la liste. */
export function occupiedUntil(m: Match) {
  if (m.status === "done") {
    if (!m.recElapsedMs) return m.start
    const begin = m.recordingStart ?? m.start
    let end = begin + Math.ceil(m.recElapsedMs / 60_000)
    if (end > 24 * 60) end = begin > m.start ? end - 24 * 60 : 24 * 60
    return end
  }
  return m.start + Math.max(m.duration, RESERVED_MIN)}
/** Durée réservée pour un match à venir ou en cours : 90 min + 30 min de prolongation possible (même valeur que le backend) */
export const RESERVED_MIN = 120
export function isCourtFree(matches: Match[], date: string, court: string, start: number, duration: number, excludeId?: string) {
  return !matches.some((m) => m.id !== excludeId && m.date === date && m.court === court
    && m.start < start + duration && start < occupiedUntil(m))
}
export const sortByStart = (a: Match, b: Match) => a.start - b.start || a.court.localeCompare(b.court)
/** Position d'un match dans le planning : un match terminé est affiché sur l'heure RÉELLE jouée
 *  (lancement -> fin de l'enregistrement) ; sinon sur son créneau prévu (début -> début + durée). */
// export function timelineSpan(m: Match): { begin: number; end: number; played: boolean } {
//   if (m.status === "done" && m.recElapsedMs) {
//     const end = occupiedUntil(m)
//     let begin = m.recordingStart ?? m.start
//     if (begin > end) begin = Math.max(DAY_START, end - Math.ceil(m.recElapsedMs / 60_000))   // lancé la veille
//     return { begin, end: Math.max(end, begin + 1), played: true }
//   }
//   return { begin: m.start, end: m.start + m.duration, played: false }
// }
