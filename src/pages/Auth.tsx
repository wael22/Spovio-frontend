import { organizerService } from "@/lib/api";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Zap,
  Calendar
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { authService } from "@/lib/api";
import { Navbar } from "@/components/Navbar";
import { CourtShot } from "@/components/how/CourtShot";
import { PadelBall } from "@/components/how/PadelGear";
import { ButtonRackets } from "@/components/how/ButtonRackets";
import { LastUsed } from "@/components/how/LastUsed";
import { prefersMotion } from "@/components/home/motion";
import "@/components/how/how.css";
import "@/components/how/howText";
import { useTranslation, Trans } from "react-i18next";

import { useAuth } from "@/hooks/useAuth";

type AuthMode = "login" | "register";

// Apparence (mêmes couleurs que les pages publiques, clair / sombre)
const FIELD = "h-12 rounded-md bg-night-card border-night-line text-ink text-base placeholder:text-night-soft/70 focus-visible:ring-2 focus-visible:ring-cyan-spovio focus-visible:ring-offset-0 focus-visible:border-cyan-spovio";
const LABEL = "flex items-center gap-2 text-sm font-semibold text-night-soft";
const EYE = "absolute right-0 top-0 h-12 w-12 flex items-center justify-center text-night-soft hover:text-ink";
const PRIMARY = "how-btn home-btn w-full !h-auto !text-lg gap-2 bg-cyan-spovio text-deep hover:bg-ink hover:text-night disabled:opacity-60";
const GOOGLE = "relative w-full h-12 gap-3 rounded-md border-night-line bg-transparent text-ink text-base font-semibold hover:bg-night-card hover:text-ink disabled:opacity-50";
const OR = "flex items-center gap-4 py-1 text-sm uppercase tracking-[0.2em] text-night-soft";
const CHECK = "mt-0.5 h-5 w-5 border-night-line data-[state=checked]:bg-cyan-spovio data-[state=checked]:border-cyan-spovio data-[state=checked]:text-deep";
const CHECK_LABEL = "text-sm text-night-soft leading-snug cursor-pointer";
const INLINE_LINK = "text-cyan-ink font-semibold underline underline-offset-4";

// Balle qui saute d'un onglet à l'autre quand on passe de Connexion à Inscription
const TabBall = ({ mode }: { mode: string }) => {
  const [anim, setAnim] = useState({ cls: "", n: 0, first: true, last: mode });
  useEffect(() => {
    setAnim((a) => a.last === mode ? a : { cls: mode === "login" ? "to-left" : "to-right", n: a.n + 1, first: false, last: mode });
  }, [mode]);
  return (
    <span key={anim.n} className={`how-tab-ball ${anim.cls}`} style={{ left: mode === "login" ? "25%" : "75%" }}>
      <PadelBall className="w-full h-full drop-shadow-[0_4px_4px_rgba(0,0,0,.35)]" />
    </span>
  );
};

const GoogleIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

const Auth = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [mode, setMode] = useState<AuthMode>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  const [registerForm, setRegisterForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    birthDate: "",
    termsAccepted: false,
    marketingConsent: false,
  });

  // Âge minimum pour s'inscrire (doit être le même que MIN_AGE dans le backend)
  const MIN_AGE = 18;
  const todayIso = new Date().toISOString().slice(0, 10);
  const ageFrom = (isoDate: string) => {
    const birth = new Date(isoDate);
    const now = new Date();
    let age = now.getFullYear() - birth.getFullYear();
    const m = now.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
    return age;
  };
  // Messages des erreurs d'inscription renvoyées par le backend
  const registerErrorMessages: Record<string, string> = {
    birth_date_required: "La date de naissance est obligatoire.",
    invalid_birth_date: "Date de naissance invalide.",
    too_young: `Spovio est réservé aux joueurs de ${MIN_AGE} ans et plus.`,
    cgu_required: "Vous devez accepter les CGU et la politique de confidentialité.",
  };
  const registerErrorText = (code?: string) => {
    const first = (code || "").split(". ")[0];
    return registerErrorMessages[first];
  };

  const [googleTermsAccepted, setGoogleTermsAccepted] = useState(() => {
    // Charger la valeur depuis localStorage au montage du composant
    const savedAcceptance = localStorage.getItem('spovio_google_terms_accepted');
    return savedAcceptance === 'true';
  });

  /* 
   * FIX: Use useAuth hook instead of direct service call to properly update 
   * global state and trigger redirects in ProtectedRoute
   */
  const { login, register, claimPendingShare, setUser } = useAuth();

  // Synchroniser les paramètres URL et les CGU
  useEffect(() => {
    // Si sur le domaine non-www, rediriger immédiatement vers www.spovio.net en conservant les paramètres
    if (window.location.hostname === 'spovio.net') {
      window.location.replace(`https://www.spovio.net${window.location.pathname}${window.location.search}`);
      return;
    }

    const urlParams = new URLSearchParams(window.location.search);
    const courtQr = urlParams.get('court_qr');
    if (courtQr) {
      localStorage.setItem('pending_court_qr', courtQr);
    }
    const shareToken = urlParams.get('share_token');
    if (shareToken) {
      localStorage.setItem('pending_share_token', shareToken);
    }

    localStorage.setItem('spovio_google_terms_accepted', googleTermsAccepted.toString());
  }, [googleTermsAccepted]);

  // Pre-fill demo credentials when loaded directly on demo instance
  useEffect(() => {
    const isDemoHost = window.location.hostname.includes('demo.spovio.net') || 
                       window.location.hostname.includes('demo');
    if (isDemoHost) {
      setLoginForm((prev) => ({
        ...prev,
        email: prev.email || 'demo@spovio.net',
        password: prev.password || 'Demo123!'
      }));
    }
  }, []);

  // Support auto-login via ?autologin=true or direct demo link token (?demoToken=... or ?token=...)
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const autoLogin = searchParams.get('autologin') === 'true' || searchParams.get('auto') === 'true';
    const demoToken = searchParams.get('demoToken') || searchParams.get('token');

    if (autoLogin) {
      setIsLoading(true);
      login({ email: 'demo@spovio.net', password: 'Demo123!' })
        .then((result) => {
          if (result && result.success && result.user) {
            toast({
              title: t("auth.loginSuccess", { defaultValue: "Connexion réussie" }),
              description: t("auth.welcomeUser", {
                name: result.user.name || result.user.email,
                defaultValue: `Bienvenue ${result.user.name || result.user.email}`,
              }),
            });
            navigate('/dashboard', { replace: true });
          } else {
            throw new Error(result?.error || 'Auto-login failed');
          }
        })
        .catch((err) => {
          console.error("Auto-login failed:", err);
          toast({
            title: t("auth.loginError", { defaultValue: "Erreur de connexion" }),
            description: "Impossible de se connecter automatiquement au compte démo.",
            variant: "destructive",
          });
        })
        .finally(() => {
          setIsLoading(false);
        });
      return;
    }

    if (demoToken) {
      setIsLoading(true);
      localStorage.setItem('token', demoToken);
      authService
        .getCurrentUser()
        .then((res) => {
          if (res.data && res.data.user) {
            setUser(res.data.user);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            toast({
              title: t("auth.loginSuccess", { defaultValue: "Connexion réussie" }),
              description: t("auth.welcomeUser", { name: res.data.user.name || res.data.user.email, defaultValue: `Bienvenue ${res.data.user.name || res.data.user.email}` }),
            });
            const role = res.data.user.role;
            let dest = "/dashboard";
            if (role === 'super_admin') {
              dest = "/admin";
            } else if (role === 'club_admin' || role === 'club' || role === 'club_staff') {
              dest = "/club";
            } else if (role === 'organisateur') {
              dest = "/organisateur";
            }
            window.location.href = dest;
          }
        })
        .catch((err) => {
          console.error("Demo token verification failed:", err);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          toast({
            title: "Demo Link Error",
            description: "Invalid or expired demo link",
            variant: "destructive",
          });
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, []);
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    // Check if demo account entered on non-demo host
    const isDemoHost = window.location.hostname.includes('demo.spovio.net') || 
                       window.location.hostname.includes('demo');
    if (!isDemoHost && loginForm.email.trim().toLowerCase() === 'demo@spovio.net') {
      setIsLoading(true);
      toast({
        title: t("auth.demoRedirectTitle", { defaultValue: "Redirection vers la démo..." }),
        description: t("auth.demoRedirectDesc", { defaultValue: "Connexion automatique à l'espace de démonstration..." }),
      });
      window.location.href = 'https://demo.spovio.net/auth?autologin=true';
      return;
    }

    setIsLoading(true);

    try {
      // Use login from auth context to update global state
      const result = await login(loginForm);

      if (result.success && result.user) {
        try { localStorage.setItem("spovio_last_login_method", "email"); } catch { /* stockage indisponible */ }
        toast({
          title: t("auth.loginSuccess"),
          description: t("auth.welcomeUser", { name: result.user.name || '' }),
        });

        // Claim pending share if any
        await claimPendingShare();

        const urlParams = new URLSearchParams(window.location.search);
        const courtQr = urlParams.get('court_qr') || localStorage.getItem('pending_court_qr');

        // lien de live ouvert avant la connexion : on y retourne
        const pendingLive = localStorage.getItem('pending_live_token');
        if (pendingLive) {
          localStorage.removeItem('pending_live_token');
          await organizerService.joinMatchLive(pendingLive).catch(() => {});   // le live apparaît dans Mes vidéos
          navigate('/dashboard');
          return;
        }

        // Redirect based on role
        const role = result.user.role;
        if (role === 'super_admin') {
          navigate("/admin");
        } else if (role === 'club' || role === 'club_admin' || role === 'club_staff') {
          navigate("/club");
        } else if (role === 'organisateur') {
          navigate("/organisateur");
        } else if (courtQr) {
          navigate(`/dashboard?court_qr=${encodeURIComponent(courtQr)}`);
        } else {
          navigate("/dashboard");
        }
      } else {
        throw new Error(result.error);
      }
    } catch (error: any) {
      console.error('Login error:', error);
      const errorCode = error?.message;
      const errorKey = errorCode ? `auth.errors.${errorCode}` : 'auth.loginErrorDesc';
      toast({
        title: t("auth.loginError"),
        description: errorCode === 'account_suspended' ? "Ce compte a été suspendu par le responsable du club." : t(errorKey, { defaultValue: error.message || t("auth.loginErrorDesc") }),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (registerForm.password !== registerForm.confirmPassword) {
      toast({
        title: t("auth.registrationError"),
        description: t("auth.passwordMismatch"),
        variant: "destructive",
      });
      return;
    }

    if (!registerForm.termsAccepted) {
      toast({
        title: t("auth.registrationError"),
        description: t("auth.termsRequired"),
        variant: "destructive",
      });
      return;
    }

    if (!registerForm.birthDate) {
      toast({
        title: t("auth.registrationError"),
        description: registerErrorMessages.birth_date_required,
        variant: "destructive",
      });
      return;
    }

    if (ageFrom(registerForm.birthDate) < MIN_AGE) {
      toast({
        title: t("auth.registrationError"),
        description: registerErrorMessages.too_young,
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const userData = {
        name: `${registerForm.firstName} ${registerForm.lastName}`,
        email: registerForm.email,
        password: registerForm.password,
        role: 'player',
        birth_date: registerForm.birthDate,
        accept_cgu: registerForm.termsAccepted,
        marketing_consent: registerForm.marketingConsent,
      };

      const result = await register(userData);

      if (result.success && result.data?.requires_verification) {
        toast({
          title: t("auth.emailSent"),
          description: t("auth.verificationSent"),
        });
        navigate('/verify-email', { state: { email: userData.email } });
      } else if (result.success) {
        await claimPendingShare();
        toast({
          title: t("auth.registrationSuccess"),
          description: t("auth.registrationSuccessDesc"),
        });
        setRegisterForm({
          firstName: "",
          lastName: "",
          email: "",
          password: "",
          confirmPassword: "",
          birthDate: "",
          termsAccepted: false,
          marketingConsent: false,
        });
        setMode("login");
        setLoginForm({ ...loginForm, email: userData.email });
      } else {
        const errorCode = result.error;
        const errorKey = errorCode ? `auth.errors.${errorCode}` : 'auth.registrationErrorDesc';
        toast({
          title: t("auth.registrationError"),
          description: registerErrorText(errorCode) || t(errorKey, { defaultValue: result.error || t("auth.registrationErrorDesc") }),
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error('Registration error:', error);
      const errorData = error?.response?.data;
      const errorCode = errorData?.error;
      const errorKey = errorCode ? `auth.errors.${errorCode}` : 'auth.registrationErrorDesc';
      toast({
        title: t("auth.registrationError"),
        description: registerErrorText(errorCode) || t(errorKey, { defaultValue: error?.message || t("auth.registrationErrorDesc") }),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };


  const handleGoogleLogin = async () => {
    // Vérifier selon le mode actuel
    const termsAccepted = mode === 'register' ? registerForm.termsAccepted : googleTermsAccepted;

    if (!termsAccepted) {
      toast({
        title: t("auth.registrationError"),
        description: t("auth.termsRequired"),
        variant: "destructive",
      });
      return;
    }

    try {
      setIsLoading(true);
      const urlParams = new URLSearchParams(window.location.search);
      const pendingCourtQr = urlParams.get('court_qr') || localStorage.getItem('pending_court_qr') || '';
      const pendingShareToken = urlParams.get('share_token') || localStorage.getItem('pending_share_token') || '';
      const response = await authService.getGoogleAuthUrl({
        court_qr: pendingCourtQr || undefined,
        share_token: pendingShareToken || undefined,
      });
      if (response.data && response.data.auth_url) {
        window.location.href = response.data.auth_url;
      } else {
        toast({
          title: t("auth.registrationError"),
          description: t("auth.googleInitError"),
          variant: "destructive",
        });
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Google auth error:", error);
      toast({
        title: t("auth.registrationError"),
        description: t("auth.googleError"),
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="font-public min-h-screen bg-night text-ink">
      <Navbar />
      <div className="min-h-screen grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] pt-16 md:pt-20">
        {/* Côté gauche (grand écran) : le terrain animé et le slogan */}
        <aside className="dark relative hidden lg:flex lg:sticky lg:top-20 lg:self-start lg:h-[calc(100vh-5rem)] flex-col justify-between overflow-hidden bg-night text-ink px-10 xl:px-14 py-12">
          <div className="absolute -top-40 -left-20 w-[50rem] h-[50rem] rounded-full bg-cyan-spovio/10 blur-[160px] pointer-events-none" />
          <h2 className="how-lines relative font-sport font-semibold text-[clamp(2.8rem,4.6vw,5rem)] leading-[0.95] tracking-[-0.055em]">
            <span><span>{(t("home.hero.title", { returnObjects: true }) as string[])[0]}</span></span>
            <span><span className="text-cyan-ink">{(t("home.hero.title", { returnObjects: true }) as string[])[1]}</span></span>
          </h2>
          <div className="relative my-10 [perspective:1400px]">
            <div style={{ transform: "rotateX(24deg) rotateZ(-3deg)", transformOrigin: "50% 60%" }} className="rounded-2xl overflow-hidden ring-1 ring-night-line bg-night-card shadow-[0_40px_120px_-30px_rgba(14,165,233,.35)]">
              <CourtShot playing={prefersMotion()} label={t("home.hero.photo")} />
            </div>
          </div>
          <p className="relative max-w-[30rem] text-lg leading-relaxed text-night-soft">{t("home.hero.subtitle")}</p>
        </aside>

        {/* Côté droit : le formulaire */}
        <main className="flex items-start lg:items-center justify-center px-5 sm:px-10 py-10 md:py-14">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-[30rem]"
          >
            <h1 className="font-sport font-semibold tracking-[-0.045em] text-[clamp(2.4rem,4vw,3.4rem)] leading-none">
              {mode === "login" ? t("auth.modeLogin") : t("auth.modeRegister")}
              <span className="text-cyan-ink">.</span>
            </h1>

            {/* Connexion / Inscription */}
            <div role="tablist" className="relative mt-10 grid grid-cols-2 border-b border-night-line">
              <TabBall mode={mode} />
              <button
                role="tab"
                aria-selected={mode === "login"}
                onClick={() => setMode("login")}
                className={`relative pb-3 pt-1 text-lg font-semibold transition-colors ${mode === "login" ? "text-ink" : "text-night-soft hover:text-ink"}`}
              >
                {t("auth.modeLogin")}
                <span className={`absolute left-0 right-0 -bottom-px h-[3px] rounded-full bg-cyan-spovio transition-transform origin-left ${mode === "login" ? "scale-x-100" : "scale-x-0"}`} />
              </button>
              <button
                role="tab"
                aria-selected={mode === "register"}
                onClick={() => setMode("register")}
                className={`relative pb-3 text-lg font-semibold transition-colors ${mode === "register" ? "text-ink" : "text-night-soft hover:text-ink"}`}
              >
                {t("auth.modeRegister")}
                <span className={`absolute left-0 right-0 -bottom-px h-[3px] rounded-full bg-cyan-spovio transition-transform origin-left ${mode === "register" ? "scale-x-100" : "scale-x-0"}`} />
              </button>
            </div>

            <AnimatePresence mode="wait">
              {mode === "login" ? (
                <motion.form
                  key="login"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  onSubmit={handleLogin}
                  className="mt-8 space-y-5"
                >
                  <div className="space-y-2">
                    <Label htmlFor="login-email" className={LABEL}>
                      <Mail className="h-4 w-4" />
                      {t("auth.email")}
                    </Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder={t("auth.placeholderEmail")}
                      value={loginForm.email}
                      onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                      className={FIELD}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="login-password" className={LABEL}>
                      <Lock className="h-4 w-4" />
                      {t("auth.password")}
                    </Label>
                    <div className="relative">
                      <Input
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        placeholder={t("auth.placeholderPassword")}
                        value={loginForm.password}
                        onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                        className={`${FIELD} pr-12`}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className={EYE}
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>

                  <div className="text-right">
                    <Link to="/forgot-password" className="home-link text-sm font-semibold">
                      {t("auth.forgotPassword")}
                    </Link>
                  </div>

                  <div className="relative">
                  <LastUsed method="email" />
                  <Button type="submit" className={PRIMARY} disabled={isLoading}>
                    {isLoading ? (
                      <ButtonRackets rally />
                    ) : (
                      <>
                        {t("auth.loginButton")}
                        <ButtonRackets />
                      </>
                    )}
                  </Button>
                  </div>

                  {/* Google OAuth */}
                  <div className={OR}>
                    <span className="h-px flex-1 bg-night-line" />
                    <span>ou</span>
                    <span className="h-px flex-1 bg-night-line" />
                  </div>

                  <div className="relative">
                  <LastUsed method="google" />
                  <Button
                    type="button"
                    variant="outline"
                    className={GOOGLE}
                    onClick={handleGoogleLogin}
                    disabled={isLoading || !googleTermsAccepted}
                  >
                    <GoogleIcon />
                    Continuer avec Google
                  </Button>
                  </div>

                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="google-terms-login"
                      checked={googleTermsAccepted}
                      onCheckedChange={(v) => setGoogleTermsAccepted(v === true)}
                      className={CHECK}
                    />
                    <Label htmlFor="google-terms-login" className={CHECK_LABEL}>
                      <Trans
                        i18nKey="auth.termsAgreement"
                        components={{
                          terms: <Link to="/terms" className={INLINE_LINK} />,
                          privacy: <Link to="/privacy" className={INLINE_LINK} />
                        }}
                      />
                    </Label>
                  </div>
                </motion.form>
              ) : (
                <motion.form
                  key="register"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  onSubmit={handleRegister}
                  className="mt-8 space-y-5"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName" className={LABEL}>
                        <User className="h-4 w-4" />
                        {t("auth.firstName")}
                      </Label>
                      <Input
                        id="firstName"
                        placeholder={t("auth.placeholderFirstName")}
                        value={registerForm.firstName}
                        onChange={(e) => setRegisterForm({ ...registerForm, firstName: e.target.value })}
                        className={FIELD}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName" className={LABEL}>{t("auth.lastName")}</Label>
                      <Input
                        id="lastName"
                        placeholder={t("auth.placeholderLastName")}
                        value={registerForm.lastName}
                        onChange={(e) => setRegisterForm({ ...registerForm, lastName: e.target.value })}
                        className={FIELD}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-email" className={LABEL}>
                      <Mail className="h-4 w-4" />
                      {t("auth.email")}
                    </Label>
                    <Input
                      id="register-email"
                      type="email"
                      placeholder={t("auth.placeholderEmail")}
                      value={registerForm.email}
                      onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                      className={FIELD}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="birth-date" className={LABEL}>
                      <Calendar className="h-4 w-4" />
                      Date de naissance
                    </Label>
                    <Input
                      id="birth-date"
                      type="date"
                      max={todayIso}
                      value={registerForm.birthDate}
                      onChange={(e) => setRegisterForm({ ...registerForm, birthDate: e.target.value })}
                      className={`${FIELD} [color-scheme:light] dark:[color-scheme:dark]`}
                      required
                    />
                    <p className="text-sm text-night-soft">Spovio est réservé aux joueurs de {MIN_AGE} ans et plus.</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-password" className={LABEL}>
                      <Lock className="h-4 w-4" />
                      {t("auth.password")}
                    </Label>
                    <div className="relative">
                      <Input
                        id="register-password"
                        type={showPassword ? "text" : "password"}
                        placeholder={t("auth.placeholderPassword")}
                        value={registerForm.password}
                        onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                        className={`${FIELD} pr-12`}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className={EYE}
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirm-password" className={LABEL}>{t("auth.confirmPassword")}</Label>
                    <Input
                      id="confirm-password"
                      type="password"
                      placeholder={t("auth.placeholderPassword")}
                      value={registerForm.confirmPassword}
                      onChange={(e) => setRegisterForm({ ...registerForm, confirmPassword: e.target.value })}
                      className={FIELD}
                      required
                    />
                  </div>

                  {/* Checkbox CGU unique pour inscription classique ET Google */}
                  <div className="flex items-start gap-3 pt-1">
                    <Checkbox
                      id="terms"
                      checked={registerForm.termsAccepted}
                      onCheckedChange={(v) => setRegisterForm({ ...registerForm, termsAccepted: v === true })}
                      className={CHECK}
                    />
                    <Label htmlFor="terms" className={CHECK_LABEL}>
                      <Trans
                        i18nKey="auth.termsAgreement"
                        components={{
                          terms: <Link to="/terms" className={INLINE_LINK} />,
                          privacy: <Link to="/privacy" className={INLINE_LINK} />
                        }}
                      />
                    </Label>
                  </div>

                  {/* Consentement marketing : facultatif, non coché par défaut (RGPD) */}
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="marketing"
                      checked={registerForm.marketingConsent}
                      onCheckedChange={(v) => setRegisterForm({ ...registerForm, marketingConsent: v === true })}
                      className={CHECK}
                    />
                    <Label htmlFor="marketing" className={CHECK_LABEL}>
                      J'accepte de recevoir les nouveautés et offres de Spovio par email (facultatif, modifiable à tout moment).
                    </Label>
                  </div>

                  <Button type="submit" className={PRIMARY} disabled={isLoading}>
                    {isLoading ? (
                      <ButtonRackets rally />
                    ) : (
                      <>
                        {t("auth.registerButton")}
                        <ButtonRackets />
                      </>
                    )}
                  </Button>

                  {/* Google OAuth */}
                  <div className={OR}>
                    <span className="h-px flex-1 bg-night-line" />
                    <span>ou</span>
                    <span className="h-px flex-1 bg-night-line" />
                  </div>

                  <div className="relative">
                  <LastUsed method="google" />
                  <Button
                    type="button"
                    variant="outline"
                    className={GOOGLE}
                    onClick={handleGoogleLogin}
                    disabled={isLoading || !registerForm.termsAccepted}
                  >
                    <GoogleIcon />
                    Continuer avec Google
                  </Button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            <p className="mt-10 text-sm text-night-soft">
              {t("footer.copyright", { year: new Date().getFullYear() })}
            </p>
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default Auth;