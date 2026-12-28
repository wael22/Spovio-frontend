import { organizerService } from "@/lib/api";
import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { authService, videoService } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

const GoogleAuthCallback = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { toast } = useToast();
    const { login } = useAuth(); // We'll just use the navigate/toast part mostly, but useAuth stores state

    useEffect(() => {
        const token = searchParams.get('token');
        console.log("GoogleAuthCallback: Token received:", token ? "Yes" : "No");

        if (!token) {
            console.error("GoogleAuthCallback: No token found in URL");
            toast({
                title: "Erreur d'authentification",
                description: "Token Google manquant",
                variant: "destructive"
            });
            navigate('/auth');
            return;
        }

        const authenticate = async () => {
            try {
                console.log("GoogleAuthCallback: Authenticating with backend...");
                // Call backend to verify token and get user session
                const response = await authService.googleAuthenticate(token);
                console.log("GoogleAuthCallback: Backyard response:", response.data);

                if (response.data && response.data.token) {
                    // 1. Stocker le token et l'utilisateur explicitement
                    localStorage.setItem('token', response.data.token);
                    try { localStorage.setItem('spovio_last_login_method', 'google'); } catch { /* stockage indisponible */ }
                    if (response.data.user) {
                        localStorage.setItem('user', JSON.stringify(response.data.user));
                    }
                    console.log("GoogleAuthCallback: Token and User stored in localStorage");

                    // 1.1 Stocker le court_qr si renvoyé par le flux OAuth
                    const courtQr = searchParams.get('court_qr');
                    if (courtQr) {
                        localStorage.setItem('pending_court_qr', courtQr);
                        console.log("GoogleAuthCallback: Stored pending_court_qr:", courtQr);
                    }

                    // 1.2 Récupérer et réclamer le lien de partage si présent
                    const shareToken = searchParams.get('share_token') || localStorage.getItem('pending_share_token');
                    if (shareToken) {
                        try {
                            const resolveResponse = await videoService.resolveShareLink(shareToken);
                            const videoId = resolveResponse.data?.video_id || resolveResponse.data?.id;
                            if (videoId) {
                                await videoService.claimShare(videoId);
                                console.log("GoogleAuthCallback: Shared video claimed:", videoId);
                            }
                            localStorage.removeItem('pending_share_token');
                        } catch (err) {
                            console.error("GoogleAuthCallback: Error claiming share:", err);
                            localStorage.removeItem('pending_share_token');
                        }
                    }

                    // 2. Mettre à jour le contexte d'authentification si possible
                    // (On suppose que login() gère ça, sinon on reloading)

                    toast({
                        title: "Connexion réussie",
                        description: `Bienvenue ${response.data.user.name}!`,
                    });

                    // 3. Redirection
                    const role = response.data.user.role;
                    console.log("GoogleAuthCallback: User role:", role);

                    let dest = "/dashboard"; // Default to dashboard for players

                    if (role === 'super_admin') {
                        dest = "/admin";
                    } else if (role === 'club_admin') {
                        dest = "/club";
                    } else if (courtQr) {
                        dest = `/dashboard?court_qr=${encodeURIComponent(courtQr)}`;
                    }

                    // lien de live ouvert avant la connexion : on y retourne
                    const pendingLive = localStorage.getItem('pending_live_token');
                    if (pendingLive) {
                        localStorage.removeItem('pending_live_token');
                        await organizerService.joinMatchLive(pendingLive).catch(() => {});   // le live apparaît dans Mes vidéos
                        dest = '/dashboard';
                    }

                    // Ensure target is on canonical domain www.spovio.net
                    if (window.location.hostname === 'spovio.net') {
                        dest = `https://www.spovio.net${dest}`;
                    }

                    console.log("GoogleAuthCallback: Redirecting to:", dest);

                    // Force refresh to ensure all axios interceptors pick up the new token
                    // Use replace to avoid back button loop
                    setTimeout(() => {
                        window.location.replace(dest);
                    }, 500); // Small delay to ensure storage and toast
                } else {
                    console.warn("GoogleAuthCallback: No token in response data");
                    throw new Error("No token received");
                }
            } catch (error: any) {
                console.error("Google auth error:", error);
                // Compte club, membre de club ou organisateur : connexion par email + mot de passe seulement
                const notPlayer = error?.response?.data?.error === 'google_not_allowed_for_account';
                toast({
                    title: "Erreur de connexion",
                    description: notPlayer
                        ? "Ce compte (club ou organisateur) se connecte avec son email et son mot de passe, pas avec Google."
                        : "Échec de l'authentification Google",
                    variant: "destructive"
                });
                navigate('/auth');
            }
        };

        authenticate();
    }, [searchParams, navigate, toast]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-background">
            <div className="flex flex-col items-center gap-4">
                <div className="h-10 w-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                <p className="text-muted-foreground animate-pulse">Authentification avec Google...</p>
            </div>
        </div>
    );
};

export default GoogleAuthCallback;
