export type MatchStatus = "upcoming" | "ready" | "live" | "done"

export type Phase =
  | "Poules"
  | "Huitième de finale"
  | "Quart de finale"
  | "Demi-finale"
  | "Finale"

export type LaunchMode = "auto" | "manual"
export type AccountStatus = "active" | "invited"

export interface Player {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  account: AccountStatus
}

export interface Team {
  name: string
  players: [Player, Player]
}

export interface HistoryEntry { time: string; label: string }
export type SetScore = [number, number]

export interface Match {
  id: string
  date: string
  court: string
  courtId?: number // id du terrain en base (API)
  start: number
  duration: number
  phase: Phase
  status: MatchStatus
  launchMode: LaunchMode
    aiRequested?: boolean   // analyse IA demandée (terrain équipé IA)
  recMaxMinutes?: number  // durée max d'enregistrement (plafond serveur)
  video: boolean
  teamA: Team
  teamB: Team
  sets: SetScore[]
  startedAt?: number
  recording?: "on" | "off" | "reported" | "paused" | "starting"
  recordingStart?: number // heure de début d'enregistrement, en minutes depuis minuit (ex. 570 = 09:30)
  recStartedAt?: number   // timestamp (ms) du dernier lancement ou de la reprise
  recElapsedMs?: number   // durée déjà enregistrée avant la dernière pause
  parts?: { session_id: string; court_id: number; court: string; part: number; at: string }[]  // parties (changement de terrain)
    liveUrl?: string | null        // flux direct du terrain (pendant l'enregistrement)
  extraRecipients?: string[]     // emails en plus des joueurs (reçoivent la vidéo à la fin)
  history: HistoryEntry[]
    recPlannedMinutes?: number | null   // arrêt automatique prévu pendant l'enregistrement (manuel 120, auto 90, + prolongations)
}

export type PlanningView = "day" | "week"
