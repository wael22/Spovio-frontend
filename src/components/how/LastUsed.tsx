import { useTranslation } from "react-i18next";

/**
 * Badge « Dernière utilisée » (comme sur OVH) : rappelle la méthode de la dernière
 * connexion RÉUSSIE sur cet appareil (email ou Google). Elle est enregistrée dans
 * handleLogin (Auth.tsx) et dans GoogleAuthCallback.tsx, seulement en cas de succès.
 * On mémorise seulement le nom de la méthode, rien d'autre.
 */
const KEY = "spovio_last_login_method";
export type LoginMethod = "email" | "google";

export const rememberLogin = (method: LoginMethod) => {
  try { localStorage.setItem(KEY, method); } catch { /* navigation privée : on ignore */ }
};

const lastLogin = (): LoginMethod | null => {
  try {
    const v = localStorage.getItem(KEY);
    return v === "email" || v === "google" ? v : null;
  } catch { return null; }
};

export function LastUsed({ method }: { method: LoginMethod }) {
  const { i18n } = useTranslation();
  if (lastLogin() !== method) return null;
  return (
    <span className="absolute -top-2.5 right-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-night border border-cyan-spovio px-2.5 py-0.5 text-xs font-semibold text-cyan-ink shadow-sm pointer-events-none">
      <span className="h-1.5 w-1.5 rounded-full bg-cyan-spovio" aria-hidden="true" />
      {i18n.language?.startsWith("en") ? "Last used" : "Dernière utilisée"}
    </span>
  );
}
