import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { ChevronLeft, ChevronRight, Copy, KeyRound, Loader2, Pencil, Plus, RefreshCw, Search, ShieldCheck, Trash2, UserRound, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
    AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
    AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { clubTeamService, type ClubTeamMember } from '@/lib/api';

/**
 * Onglet « Équipe » du compte club (visible seulement par le responsable du club).
 * Le responsable ajoute des sous-admins et choisit, par interrupteur, ce que chacun peut faire.
 */

// Ce que chaque accès permet (affiché sous l'interrupteur)
const PERMISSION_HELP: Record<string, string> = {
    players: 'Voir les joueurs et abonnés du club, et leur offrir des crédits',
    credits: 'Acheter des crédits pour le club',
    courts: 'Voir les terrains et arrêter un enregistrement en cours',
    videos: 'Voir les vidéos enregistrées dans le club',
    history: "Voir l'historique des actions du club",
};

const DEFAULT_LABELS: Record<string, string> = {
    players: 'Joueurs (voir, offrir des crédits)',
    credits: 'Achat de crédits pour le club',
    courts: 'Terrains',
    videos: 'Vidéos',
    history: 'Historique',
};

const ERROR_TEXT: Record<string, string> = {
    name_required: 'Le nom est obligatoire.',
    invalid_email_format: "L'adresse email n'est pas valide.",
    password_too_short: 'Le mot de passe doit contenir au moins 8 caractères.',
    email_already_exists: 'Cette adresse email est déjà utilisée par un compte Spovio.',
    first_name_letters_required: 'Le prénom doit contenir au moins une lettre.',
    member_not_found: "Ce membre n'existe plus.",
};

const errorText = (err: any, fallback: string) => {
    const code: string = err?.response?.data?.error || '';
    const first = code.split('. ')[0];
    return ERROR_TEXT[first] || fallback;
};

// Mot de passe provisoire lisible (sans 0/O, 1/l/I)
const generatePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    const values = new Uint32Array(12);
    crypto.getRandomValues(values);
    return Array.from(values, (v) => chars[v % chars.length]).join('');
};

const PAGE_SIZE = 10;

// Recherche sans accents ni majuscules
const plain = (text: string) => text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Aperçu de l'identifiant créé par le serveur : initiales du club + prénom (7 lettres), ex. kpc.mariem@spovio.net
const lettersOnly = (text: string) =>
    text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
const loginPreview = (clubName: string, firstName: string) => {
    const initials = clubName.split(/[\s\-_.]+/).map((w) => lettersOnly(w).charAt(0)).join('').slice(0, 6) || 'club';
    const first = lettersOnly(firstName).slice(0, 7);
    return first ? `${initials}.${first}@spovio.net` : '';
};

type FormState = {
    name: string;
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    permissions: string[];
    active: boolean;
};

const emptyForm: FormState = { name: '', firstName: '', lastName: '', email: '', password: '', permissions: [], active: true };

const ClubTeamTab: React.FC<{ clubName?: string }> = ({ clubName = '' }) => {
    const [members, setMembers] = useState<ClubTeamMember[]>([]);
    const [labels, setLabels] = useState<Record<string, string>>(DEFAULT_LABELS);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);

    // Fiche (ajout ou modification)
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<ClubTeamMember | null>(null);
    const [form, setForm] = useState<FormState>(emptyForm);
    const [saving, setSaving] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);

    // Mot de passe à transmettre au membre, affiché une seule fois après l'enregistrement
    const [shownPassword, setShownPassword] = useState<{ email: string; password: string } | null>(null);

    const load = async () => {
        try {
            setLoading(true);
            const res = await clubTeamService.listMembers();
            setMembers(res.data.members || []);
            if (res.data.available_permissions) setLabels(res.data.available_permissions);
        } catch (err) {
            toast.error("Impossible de charger l'équipe du club");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const openAdd = () => {
        setEditing(null);
        setForm({ ...emptyForm, password: generatePassword() });
        setDialogOpen(true);
    };

    const openEdit = (m: ClubTeamMember) => {
        setEditing(m);
        setForm({ ...emptyForm, name: m.name, email: m.email, permissions: [...m.permissions], active: m.active });
        setDialogOpen(true);
    };

    const togglePermission = (key: string, on: boolean) => {
        setForm((f) => ({
            ...f,
            permissions: on ? [...f.permissions.filter((p) => p !== key), key] : f.permissions.filter((p) => p !== key),
        }));
    };

    const copy = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            toast.success('Copié');
        } catch {
            toast.error('Copie impossible, sélectionnez le texte à la main');
        }
    };

    const save = async (e: React.FormEvent) => {
        e.preventDefault();
        if (editing ? !form.name.trim() : (!form.firstName.trim() || !form.lastName.trim())) return toast.error('Le prénom et le nom sont obligatoires.');
        if (!editing && form.password.length < 8) return toast.error(ERROR_TEXT.password_too_short);
        if (editing && form.password && form.password.length < 8) return toast.error(ERROR_TEXT.password_too_short);

        try {
            setSaving(true);
            if (editing) {
                const payload: Record<string, any> = {
                    name: form.name.trim(),
                    permissions: form.permissions,
                    active: form.active,
                };
                if (form.password) payload.password = form.password;
                await clubTeamService.updateMember(editing.id, payload);
                toast.success('Membre mis à jour');
                if (form.password) setShownPassword({ email: editing.email, password: form.password });
            } else {
                const res = await clubTeamService.addMember({
                    first_name: form.firstName.trim(),
                    last_name: form.lastName.trim(),
                    password: form.password,
                    permissions: form.permissions,
                });
                toast.success('Membre ajouté');
                // L'identifiant est créé par le serveur (une variante si le premier est déjà pris)
                setShownPassword({ email: res.data.member.email, password: form.password });
            }
            setDialogOpen(false);
            load();
        } catch (err) {
            toast.error(errorText(err, "L'enregistrement a échoué"));
        } finally {
            setSaving(false);
        }
    };

    const remove = async () => {
        if (!editing) return;
        try {
            setDeleting(true);
            await clubTeamService.deleteMember(editing.id);
            toast.success('Membre supprimé');
            setConfirmDelete(false);
            setDialogOpen(false);
            load();
        } catch (err) {
            toast.error(errorText(err, 'La suppression a échoué'));
        } finally {
            setDeleting(false);
        }
    };

    const permissionKeys = Object.keys(labels);

    // Recherche (nom ou identifiant) + pagination
    const filtered = useMemo(() => {
        const q = plain(search.trim());
        return q ? members.filter((m) => plain(`${m.name} ${m.email}`).includes(q)) : members;
    }, [members, search]);
    const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const currentPage = Math.min(page, pageCount);
    const shown = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            {/* En-tête */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 border-b border-gray-200 dark:border-gray-700">
                <div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                        <Users className="h-5 w-5 text-blue-600" />
                        Équipe du club
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Ajoutez des membres et choisissez ce que chacun peut voir et faire. Vous seul gérez l'équipe.
                    </p>
                </div>
                <Button onClick={openAdd} className="gap-2 shrink-0">
                    <Plus className="h-4 w-4" />
                    Ajouter un membre
                </Button>
            </div>

            {/* Liste */}
            {loading ? (
                <div className="flex justify-center py-12">
                    <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
                </div>
            ) : members.length === 0 ? (
                <div className="text-center py-12 px-6">
                    <UserRound className="h-10 w-10 mx-auto text-gray-300 mb-3" />
                    <p className="font-medium text-gray-900 dark:text-white">Aucun membre pour le moment</p>
                    <p className="text-sm text-gray-500 mt-1">
                        Ajoutez un membre de votre équipe (accueil, gérant…) pour qu'il ait son propre accès.
                    </p>
                </div>
            ) : (
                <>
                    {/* Recherche */}
                    <div className="px-6 py-3 border-b border-gray-100 dark:border-gray-700">
                        <div className="relative max-w-sm">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                                value={search}
                                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                                placeholder="Rechercher un membre (nom, identifiant)"
                                className="pl-9"
                            />
                        </div>
                    </div>
                    {/* En-têtes de colonnes (grand écran) */}
                    <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 text-xs font-medium uppercase tracking-wide text-gray-500 border-b border-gray-100 dark:border-gray-700">
                        <div className="col-span-5">Membre</div>
                        <div className="col-span-5">Accès</div>
                        <div className="col-span-2 text-right">Statut</div>
                    </div>
                    {shown.length === 0 && (
                        <p className="px-6 py-8 text-center text-sm text-gray-500">Aucun membre trouvé</p>
                    )}
                    <ul className="max-h-[480px] overflow-y-auto divide-y divide-gray-100 dark:divide-gray-700">
                        {shown.map((m) => (
                            <li
                                key={m.id}
                                onClick={() => openEdit(m)}
                                className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 px-6 py-4 items-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors"
                            >
                                <div className="md:col-span-5 flex items-center gap-3 min-w-0">
                                    <div className="h-9 w-9 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 flex items-center justify-center font-semibold shrink-0">
                                        {(m.name || '?').charAt(0).toUpperCase()}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-medium text-gray-900 dark:text-white truncate">{m.name}</p>
                                        <p className="text-sm text-gray-500 truncate">{m.email}</p>
                                    </div>
                                </div>
                                <div className="md:col-span-5 flex flex-wrap gap-1.5">
                                    {m.permissions.length === 0 ? (
                                        <span className="text-sm text-gray-400">Aucun accès</span>
                                    ) : (
                                        m.permissions.map((p) => (
                                            <Badge key={p} variant="secondary" className="font-normal">
                                                {labels[p] || p}
                                            </Badge>
                                        ))
                                    )}
                                </div>
                                <div className="md:col-span-2 flex items-center md:justify-end gap-2">
                                    {m.active ? (
                                        <Badge className="bg-green-100 text-green-700 hover:bg-green-100 dark:bg-green-900/40 dark:text-green-300">Actif</Badge>
                                    ) : (
                                        <Badge className="bg-gray-200 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300">Suspendu</Badge>
                                    )}
                                    <Pencil className="h-4 w-4 text-gray-400" />
                                </div>
                            </li>
                        ))}
                    </ul>
                    {/* Pagination : 10 membres par page */}
                    {pageCount > 1 && (
                        <div className="flex items-center justify-between gap-2 px-6 py-3 border-t border-gray-100 dark:border-gray-700 text-sm text-gray-500">
                            <span>{filtered.length} membre{filtered.length > 1 ? 's' : ''}</span>
                            <div className="flex items-center gap-2">
                                <Button type="button" variant="outline" size="icon" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>
                                    <ChevronLeft className="h-4 w-4" />
                                </Button>
                                <span>Page {currentPage} / {pageCount}</span>
                                <Button type="button" variant="outline" size="icon" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)}>
                                    <ChevronRight className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Fiche ajout / modification */}
            <Dialog open={dialogOpen} onOpenChange={(o) => !saving && setDialogOpen(o)}>
                <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{editing ? 'Modifier le membre' : 'Ajouter un membre'}</DialogTitle>
                        <DialogDescription>
                            {editing
                                ? 'Changez ses accès, suspendez son compte ou donnez-lui un nouveau mot de passe.'
                                : "Spovio lui crée un identifiant de connexion. Il se connectera avec cet identifiant et ce mot de passe provisoire."}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={save} className="space-y-5">
                        {editing ? (
                            <>
                                <div className="space-y-2">
                                    <Label htmlFor="team-name">Nom complet</Label>
                                    <Input
                                        id="team-name"
                                        value={form.name}
                                        maxLength={100}
                                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Identifiant de connexion</Label>
                                    <p className="font-mono text-sm rounded-md bg-gray-50 dark:bg-gray-900 px-3 py-2 truncate">{form.email}</p>
                                    <p className="text-xs text-gray-500">L'identifiant ne peut pas être changé.</p>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-2">
                                        <Label htmlFor="team-first">Prénom</Label>
                                        <Input
                                            id="team-first"
                                            value={form.firstName}
                                            maxLength={50}
                                            onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                                            placeholder="Ex. : Sami"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="team-last">Nom</Label>
                                        <Input
                                            id="team-last"
                                            value={form.lastName}
                                            maxLength={49}
                                            onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                                            placeholder="Ex. : Ben Ali"
                                            required
                                        />
                                    </div>
                                </div>
                                {loginPreview(clubName, form.firstName) && (
                                    <p className="font-mono text-sm text-blue-800 dark:text-blue-200 rounded-lg bg-blue-50 dark:bg-blue-900/30 px-4 py-3 truncate">
                                        {loginPreview(clubName, form.firstName)}
                                    </p>
                                )}
                            </>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="team-password" className="flex items-center gap-2">
                                <KeyRound className="h-4 w-4 text-gray-500" />
                                {editing ? 'Nouveau mot de passe (facultatif)' : 'Mot de passe provisoire'}
                            </Label>
                            <div className="flex gap-2">
                                <Input
                                    id="team-password"
                                    value={form.password}
                                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                                    placeholder={editing ? 'Laisser vide pour ne pas changer' : ''}
                                    autoComplete="new-password"
                                    className="font-mono"
                                    required={!editing}
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    title="Générer un mot de passe"
                                    onClick={() => setForm({ ...form, password: generatePassword() })}
                                >
                                    <RefreshCw className="h-4 w-4" />
                                </Button>
                            </div>
                            <p className="text-xs text-gray-500">8 caractères minimum. Transmettez-le au membre en main propre.</p>
                        </div>

                        {/* Interrupteurs d'accès */}
                        <div className="space-y-2">
                            <Label className="flex items-center gap-2">
                                <ShieldCheck className="h-4 w-4 text-gray-500" />
                                Accès
                            </Label>
                            <div className="rounded-lg border border-gray-200 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700">
                                {permissionKeys.map((key) => (
                                    <label
                                        key={key}
                                        htmlFor={`perm-${key}`}
                                        className="flex items-center justify-between gap-4 px-4 py-3 cursor-pointer"
                                    >
                                        <div>
                                            <p className="text-sm font-medium text-gray-900 dark:text-white">{labels[key]}</p>
                                            {PERMISSION_HELP[key] && (
                                                <p className="text-xs text-gray-500">{PERMISSION_HELP[key]}</p>
                                            )}
                                        </div>
                                        <Switch
                                            id={`perm-${key}`}
                                            checked={form.permissions.includes(key)}
                                            onCheckedChange={(on) => togglePermission(key, on)}
                                        />
                                    </label>
                                ))}
                            </div>
                            <p className="text-xs text-gray-500">La gestion de l'équipe et du profil du club reste réservée à vous.</p>
                        </div>

                        {editing && (
                            <label
                                htmlFor="team-active"
                                className="flex items-center justify-between gap-4 rounded-lg border border-gray-200 dark:border-gray-700 px-4 py-3 cursor-pointer"
                            >
                                <div>
                                    <p className="text-sm font-medium text-gray-900 dark:text-white">Compte actif</p>
                                    <p className="text-xs text-gray-500">Désactivé : le membre ne peut plus se connecter, ses accès sont gardés.</p>
                                </div>
                                <Switch
                                    id="team-active"
                                    checked={form.active}
                                    onCheckedChange={(on) => setForm({ ...form, active: on })}
                                />
                            </label>
                        )}

                        <DialogFooter className="flex-col-reverse sm:flex-row sm:justify-between gap-2">
                            {editing ? (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    className="text-red-600 hover:text-red-700 hover:bg-red-50 gap-2"
                                    onClick={() => setConfirmDelete(true)}
                                >
                                    <Trash2 className="h-4 w-4" />
                                    Supprimer
                                </Button>
                            ) : <span />}
                            <div className="flex gap-2 justify-end">
                                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
                                    Annuler
                                </Button>
                                <Button type="submit" disabled={saving} className="gap-2">
                                    {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                                    {editing ? 'Enregistrer' : 'Ajouter'}
                                </Button>
                            </div>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Confirmation de suppression */}
            <AlertDialog open={confirmDelete} onOpenChange={(o) => !deleting && setConfirmDelete(o)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Supprimer {editing?.name} ?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Son compte sera fermé et il ne pourra plus se connecter. Les actions qu'il a faites restent dans l'historique du club.
                            Cette suppression est définitive.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleting}>Annuler</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={(e) => { e.preventDefault(); remove(); }}
                            disabled={deleting}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Supprimer'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Identifiants à transmettre (affichés une seule fois) */}
            <Dialog open={!!shownPassword} onOpenChange={(o) => !o && setShownPassword(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Identifiants à transmettre</DialogTitle>
                        <DialogDescription>
                            Notez-les maintenant : le mot de passe ne sera plus affiché ensuite.
                        </DialogDescription>
                    </DialogHeader>
                    {shownPassword && (
                        <div className="space-y-3">
                            <div className="flex items-center justify-between gap-2 rounded-lg bg-gray-50 dark:bg-gray-900 px-4 py-3">
                                <div className="min-w-0">
                                    <p className="text-xs text-gray-500">Identifiant de connexion</p>
                                    <p className="font-mono text-sm truncate">{shownPassword.email}</p>
                                </div>
                                <Button type="button" variant="ghost" size="icon" onClick={() => copy(shownPassword.email)}>
                                    <Copy className="h-4 w-4" />
                                </Button>
                            </div>
                            <div className="flex items-center justify-between gap-2 rounded-lg bg-gray-50 dark:bg-gray-900 px-4 py-3">
                                <div className="min-w-0">
                                    <p className="text-xs text-gray-500">Mot de passe</p>
                                    <p className="font-mono text-sm">{shownPassword.password}</p>
                                </div>
                                <Button type="button" variant="ghost" size="icon" onClick={() => copy(shownPassword.password)}>
                                    <Copy className="h-4 w-4" />
                                </Button>
                            </div>
                            <p className="text-xs text-gray-500">
                                Il se connecte sur la page de connexion habituelle de Spovio et arrive sur l'espace du club.
                            </p>
                        </div>
                    )}
                    <DialogFooter>
                        <Button onClick={() => setShownPassword(null)}>J'ai noté</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default ClubTeamTab;