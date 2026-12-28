import { ReactNode, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { authService, termsNoticeService } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
// Lien des CGU : mettre le même que dans la page d'inscription (Auth.tsx)
const CGU_URL = '/terms';
const MIN_AGE = 18;

/** Un joueur doit avoir une date de naissance et des CGU acceptées (comptes Google, anciens comptes). */
export const isProfileIncomplete = (user: any) =>
    !!user && user.role === 'player' && (!user.birth_date || !user.cgu_accepted_at);

const ERRORS: Record<string, string> = {
    birth_date_required: 'Indiquez votre date de naissance.',
    invalid_birth_date: 'Date de naissance invalide.',
    cgu_required: "Vous devez accepter les conditions générales d'utilisation.",
};

/**
 * Écran obligatoire « Complétez votre profil ».
 * Affiché à la place de la page tant que le profil du joueur est incomplet.
 */
export default function CompleteProfileGate({ children }: { children: ReactNode }) {
    const { user, setUser, logout } = useAuth();
    const [birthDate, setBirthDate] = useState('');
    const [acceptCgu, setAcceptCgu] = useState(false);
    const [marketing, setMarketing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [tooYoung, setTooYoung] = useState(false);
    // CGU + marketing : affichés seulement si le compte n'a jamais accepté les CGU (compte créé par un
    // organisateur, Google…) ou s'il n'a pas donné son accord marketing. Sinon : date de naissance seule.
    const [consents, setConsents] = useState<{ cgu: boolean; marketing: boolean } | null>(null);
    const incomplete = isProfileIncomplete(user);

    useEffect(() => {
        if (!incomplete) return;
        let cancelled = false;
        termsNoticeService.get()
            .then(({ data }) => { if (!cancelled) setConsents({ cgu: !!data.cgu_accepted, marketing: !!data.marketing_consent }); })
            .catch(() => { if (!cancelled) setConsents({ cgu: !!user?.cgu_accepted_at, marketing: false }); });
        return () => { cancelled = true; };
    }, [incomplete, user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

    if (!incomplete) return <>{children}</>;
    if (!consents) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
                <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
            </div>
        );
    }

    const needsBirthDate = !user?.birth_date;
    const showConsents = !user?.cgu_accepted_at || !consents.cgu || !consents.marketing;
    const maxDate = new Date(new Date().setFullYear(new Date().getFullYear() - 18)).toISOString().slice(0, 10);
    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (needsBirthDate && !birthDate) { setError(ERRORS.birth_date_required); return; }
        if (showConsents && !acceptCgu) { setError(ERRORS.cgu_required); return; }
        try {
            setSaving(true);
            const { data } = await authService.completeProfile({
                birth_date: needsBirthDate ? birthDate : undefined,
                ...(showConsents ? { accept_cgu: true, marketing_consent: marketing } : {}),
            });
            setUser(data.user);
            localStorage.setItem('user', JSON.stringify(data.user));
        } catch (err: any) {
            const code: string = err.response?.data?.error || '';
            if (code === 'too_young') { setTooYoung(true); return; }
            setError(code.split('. ').map((c) => ERRORS[c]).filter(Boolean).join(' ') || 'Une erreur est survenue. Réessayez.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4 dark:bg-gray-950">
            <Card className="w-full max-w-md">
                {tooYoung ? (
                    <>
                        <CardHeader>
                            <CardTitle>Accès impossible</CardTitle>
                            <CardDescription>
                                Spovio est réservé aux personnes de {MIN_AGE} ans et plus. Votre compte ne peut pas être utilisé.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button className="w-full" onClick={() => logout()}>Se déconnecter</Button>
                        </CardContent>
                    </>
                ) : (
                    <>
                        <CardHeader>
                            <CardTitle>Complétez votre profil</CardTitle>
                            <CardDescription>
                                {showConsents
                                    ? "Avant de continuer, nous avons besoin de quelques informations. Cela ne prend qu'un instant."
                                    : 'Il ne manque que votre date de naissance. Cela ne prend qu\'un instant.'}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="space-y-4">
                                {needsBirthDate && (
                                    <div className="space-y-1">
                                        <label htmlFor="cp-birth" className="text-sm font-medium">Date de naissance</label>
                                        <input
                                            id="cp-birth"
                                            type="date"
                                            max={maxDate}
                                            value={birthDate}
                                            onChange={(e) => setBirthDate(e.target.value)}
                                            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                                            required
                                        />
                                        <p className="text-xs text-gray-500">Spovio est réservé aux {MIN_AGE} ans et plus.</p>
                                    </div>
                                )}
                                {showConsents && (<>
                                <label className="flex cursor-pointer items-start gap-2 text-sm">
                                    <Checkbox className="mt-0.5" checked={acceptCgu} onCheckedChange={(v) => setAcceptCgu(v === true)} />
                                    <span>
                                        J'accepte les{' '}
                                        <a href={CGU_URL} target="_blank" rel="noopener noreferrer" className="underline">conditions générales d'utilisation</a>
                                        {' '}(obligatoire)
                                    </span>
                                </label>
                                <label className="flex cursor-pointer items-start gap-2 text-sm">
                                    <Checkbox className="mt-0.5" checked={marketing} onCheckedChange={(v) => setMarketing(v === true)} />
                                    <span>J'accepte de recevoir les actualités et offres de Spovio (facultatif)</span>
                                </label>
                                </>)}
                                {error && <p className="text-sm text-red-600">{error}</p>}
                                <Button type="submit" className="w-full" disabled={saving}>
                                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Valider'}
                                </Button>
                                <button type="button" onClick={() => logout()} className="w-full text-center text-xs text-gray-500 underline">
                                    Se déconnecter
                                </button>
                            </form>
                        </CardContent>
                    </>
                )}
            </Card>
        </div>
    );
}