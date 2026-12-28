import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { isProfileIncomplete } from "@/components/CompleteProfileGate";
import { termsNoticeService } from "@/lib/api";
import { PadelBall, PadelRacket } from "@/components/how/PadelGear";

/**
 * Nouvelles CGU et politique de confidentialité (version 2 du 26/12/2026) : fenêtre BLOQUANTE.
 * L'utilisateur doit cliquer « J'accepte » pour continuer ; la croix le déconnecte.
 * Affichée UNE SEULE FOIS par compte : l'acceptation est enregistrée sur le serveur (tous les appareils).
 * Jamais pour le super admin. Le serveur décide (/api/auth/terms-notice) ; le localStorage sert seulement
 * de secours si le serveur ne répond pas. Les liens s'ouvrent dans un nouvel onglet.
 * Pour une prochaine version : changer CURRENT_TERMS côté backend (terms_notice.py) et NOTICE_VERSION ici.
 */
const NOTICE_VERSION = "cgu-2026-12-26";
const EFFECTIVE_DATE = "2026-12-26";
const HIDDEN_ON = ["/terms", "/privacy", "/auth", "/verify-email", "/reset-password", "/google-auth-callback", "/super-secret-login"];

const TEXT = {
  fr: {
    title: "Nos nouvelles Conditions et Politique de confidentialité s'appliquent",
    p1: "Depuis le 26 décembre 2026, nos Conditions d'utilisation et notre Politique de confidentialité mises à jour s'appliquent. Elles expliquent plus clairement le fonctionnement de Spovio et la manière dont nous traitons vos données.",
    p2: "Pour continuer à utiliser Spovio, vous devez accepter les Conditions mises à jour.",
    p3: "Si vous ne les acceptez pas, fermez cette fenêtre\u00a0: vous serez déconnecté.",
    terms: "Conditions d'utilisation",
    privacy: "Politique de confidentialité",
    ok: "J'accepte",
    close: "Refuser et se déconnecter",
    doc: "CGU",
  },
  en: {
    title: "Our new Terms and Privacy Policy now apply",
    p1: "Since 26 December 2026, our updated Terms of Use and Privacy Policy apply. They explain more clearly how Spovio works and how we handle your data.",
    p2: "To keep using Spovio, you need to accept the updated Terms.",
    p3: "If you do not accept them, close this window: you will be logged out.",
    terms: "Terms of Use",
    privacy: "Privacy Policy",
    ok: "I accept",
    close: "Decline and log out",
    doc: "TERMS",
  },
};

const storageKey = (id: unknown) => `spovio_terms_notice_${id ?? "anon"}`;

function alreadySeen(id: unknown) {
  try { return localStorage.getItem(storageKey(id)) === NOTICE_VERSION; } catch { return false; }
}
function markSeen(id: unknown) {
  try { localStorage.setItem(storageKey(id), NOTICE_VERSION); } catch { /* navigation privée */ }
}

/* ---------- Illustration animée : service, la balle frappe le document, coche ---------- */
const LOOP = 3.6;

function PadelScene({ docLabel }: { docLabel: string }) {
  const still = useReducedMotion();
  const loop = still ? { duration: 0 } : { duration: LOOP, repeat: Infinity, ease: "easeInOut" as const };

  return (
    <div className="relative h-44 sm:h-48 overflow-hidden" aria-hidden="true">
      {/* fond : bloc cyan incliné + lignes de terrain */}
      <div className="absolute inset-x-6 top-4 bottom-2 -rotate-3 rounded-[28px] bg-cyan-spovio" />
      <div className="absolute inset-x-10 top-8 bottom-6 rotate-2 rounded-[24px] bg-cyan-spovio/40" />
      <svg viewBox="0 0 400 240" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
        <g stroke="#0B1120" strokeOpacity=".22" strokeWidth="2" fill="none">
          <line x1="40" y1="200" x2="360" y2="200" />
          <line x1="200" y1="200" x2="200" y2="150" />
          <rect x="70" y="150" width="260" height="50" rx="2" />
        </g>
        {/* filet */}
        <g stroke="#0B1120" strokeOpacity=".35" strokeWidth="1.5">
          <line x1="196" y1="150" x2="196" y2="118" />
          <line x1="196" y1="118" x2="204" y2="118" />
          {[0, 1, 2, 3].map((i) => <line key={i} x1="196" y1={124 + i * 7} x2="204" y2={124 + i * 7} />)}
        </g>
      </svg>

      {/* raquette : prise d'élan puis frappe */}
      <motion.div
        className="absolute left-[14%] top-[16%] w-[16%] origin-[50%_85%]"
        animate={still ? { rotate: 0 } : { rotate: [-35, -35, 30, 5, -35] }}
        transition={{ ...loop, times: [0, 0.12, 0.2, 0.45, 1] }}
      >
        <PadelRacket className="w-full drop-shadow-[0_8px_10px_rgba(11,17,32,.35)]" />
      </motion.div>

      {/* document CGU qui reçoit la balle */}
      <motion.div
        className="absolute right-[14%] top-[8%] w-[26%] aspect-[3/4] rounded-xl bg-white shadow-[0_14px_30px_rgba(11,17,32,.35)] border-2 border-[#0B1120] p-[7%]"
        animate={still ? { rotate: 4 } : { rotate: [4, 4, -4, 6, 4], scale: [1, 1, 1.08, 0.98, 1] }}
        transition={{ ...loop, times: [0, 0.47, 0.52, 0.6, 0.7] }}
      >
        <div className="whitespace-nowrap font-sport text-[11px] sm:text-xs font-bold tracking-wide text-[#0B1120]">{docLabel} v2</div>
        <div className="mt-2 space-y-1.5">
          {[100, 85, 92, 70, 80].map((w, i) => (
            <div key={i} className="h-1.5 rounded-full bg-[#0B1120]/15" style={{ width: `${w}%` }} />
          ))}
        </div>
        {/* tampon coché */}
        <div className="absolute bottom-[6%] right-[8%] grid h-9 w-9 place-items-center rounded-full bg-[#0B1120]">
          <svg viewBox="0 0 24 24" className="h-5 w-5">
            <motion.path
              d="M5 12.5 L10 17 L19 7"
              fill="none" stroke="#0EA5E9" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"
              initial={{ pathLength: still ? 1 : 0 }}
              animate={still ? { pathLength: 1 } : { pathLength: [0, 0, 1, 1, 0] }}
              transition={{ ...loop, times: [0, 0.52, 0.64, 0.92, 1] }}
            />
          </svg>
        </div>
      </motion.div>

      {/* balle : part de la raquette, passe le filet en cloche, frappe le document puis retombe */}
      {!still && (
        <motion.div
          className="absolute w-[7%] max-w-[30px]"
          animate={{
            left: ["20%", "20%", "42%", "62%", "68%", "74%"],
            top: ["26%", "26%", "2%", "30%", "62%", "78%"],
            opacity: [0, 1, 1, 1, 1, 0],
            rotate: [0, 0, 240, 420, 600, 720],
          }}
          transition={{ ...loop, ease: "linear", times: [0, 0.2, 0.36, 0.5, 0.68, 0.85] }}
        >
          <PadelBall className="w-full drop-shadow-[0_4px_4px_rgba(11,17,32,.4)]" />
        </motion.div>
      )}
    </div>
  );
}

/* ---------- Fenêtre ---------- */
export default function TermsUpdateNotice({ preview = false }: { preview?: boolean }) {
  const { user, loading, logout } = useAuth();
  const { pathname } = useLocation();
  const { i18n } = useTranslation();
  const t = (i18n.language || "fr").startsWith("en") ? TEXT.en : TEXT.fr;
  const [open, setOpen] = useState(false);
  const [required, setRequired] = useState<boolean | null>(null);
  const [checkedFor, setCheckedFor] = useState<unknown>(null);
  const isSuperAdmin = (user as any)?.role === "super_admin";

  // Une seule question au serveur par compte connecté (pas à chaque page)
  useEffect(() => {
    if (preview || loading || !user || isSuperAdmin || isProfileIncomplete(user)) return;
    if (checkedFor === user.id) return;
    setCheckedFor(user.id);
    termsNoticeService.get()
      .then(({ data }) => {
        setRequired(!!data.required);
        if (!data.required) markSeen(user.id);
      })
      .catch(() => {
        // serveur injoignable ou ancienne version : ancien comportement (date d'inscription + navigateur)
        const created = (user as any).created_at as string | undefined;
        setRequired(!(created && created.slice(0, 10) >= EFFECTIVE_DATE) && !alreadySeen(user.id));
      });
  }, [preview, user, loading, isSuperAdmin, checkedFor]);

  useEffect(() => {
    if (preview) { setOpen(true); return; }
    if (!user || isSuperAdmin || isProfileIncomplete(user)) { setOpen(false); return; }
    if (HIDDEN_ON.some((p) => pathname.startsWith(p))) { setOpen(false); return; }
    setOpen(required === true);
  }, [preview, user, isSuperAdmin, required, pathname]);

  // « J'accepte » : seule façon de fermer la fenêtre ; enregistré sur le serveur, plus jamais affichée
  const accept = () => {
    setOpen(false);
    setRequired(false);
    if (preview) return;
    markSeen(user?.id);
    termsNoticeService.accept().catch(() => { /* réessayé à la prochaine connexion si le serveur n'a pas répondu */ });
  };

  // La croix : refus = déconnexion (rien n'est mémorisé, la fenêtre reviendra à la prochaine connexion)
  const decline = async () => {
    setOpen(false);
    if (preview) return;
    try { await logout(); } finally { window.location.assign("/"); }
  };

  // Page bloquée derrière : pas de défilement, Échap désactivé
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") e.preventDefault(); };
    window.addEventListener("keydown", onKey, true);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey, true); };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        >
          <motion.div
            role="dialog" aria-modal="true" aria-labelledby="terms-notice-title" tabIndex={-1}
            ref={(el) => el?.focus({ preventScroll: true })}
            className="font-public outline-none relative flex h-full w-full flex-col overflow-y-auto bg-night text-ink sm:h-auto sm:max-h-[96vh] sm:max-w-md sm:rounded-3xl sm:border sm:border-night-line sm:shadow-2xl"
            initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}
            transition={{ type: "spring", damping: 26, stiffness: 260 }}
          >
            <button
              onClick={decline}
              aria-label={t.close}
              title={t.close}
              className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-night-soft"
            >
              <X className="h-6 w-6" />
            </button>

            <div className="pt-12 sm:pt-11">
              <PadelScene docLabel={t.doc} />
            </div>

            <div className="flex flex-1 flex-col px-6 pb-6 pt-3 sm:px-8 sm:pb-8">
              <h2 id="terms-notice-title" className="font-sport text-[24px] sm:text-[27px] font-bold leading-tight text-ink">
                {t.title}
              </h2>
              <div className="mt-3 space-y-2.5 text-[15px] leading-relaxed text-ink/80">
                <p>{t.p1}</p>
                <p>{t.p2}</p>
                <p>{t.p3}</p>
              </div>

              <div className="mt-auto pt-6 space-y-3">
                <button
                  onClick={accept}
                  className="w-full min-h-[54px] rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ink bg-cyan-spovio px-6 font-sport text-lg font-semibold text-[#0B1120] transition hover:brightness-95 active:scale-[.99]"
                >
                  {t.ok}
                </button>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/terms" target="_blank" rel="noopener noreferrer"
                    className="grid min-h-[48px] place-items-center rounded-2xl border border-night-line px-3 text-center text-sm font-semibold text-ink hover:bg-night-soft"
                  >
                    {t.terms}
                  </Link>
                  <Link
                    to="/privacy" target="_blank" rel="noopener noreferrer"
                    className="grid min-h-[48px] place-items-center rounded-2xl border border-night-line px-3 text-center text-sm font-semibold text-ink hover:bg-night-soft"
                  >
                    {t.privacy}
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
