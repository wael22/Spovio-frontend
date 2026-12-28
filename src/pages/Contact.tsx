import { useState } from "react";
import { motion } from "framer-motion";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Building2,
  User,
  MessageSquare,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";
import { useTranslation } from "react-i18next";
import "@/components/how/how.css";

// Apparence des champs (mêmes couleurs que les pages publiques, clair / sombre)
const FIELD = "h-12 rounded-md bg-night-card border-night-line text-ink text-base placeholder:text-night-soft/70 focus-visible:ring-2 focus-visible:ring-cyan-spovio focus-visible:ring-offset-0 focus-visible:border-cyan-spovio";
const LABEL = "block text-sm font-semibold text-night-soft mb-2";

const ContactPage = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    type: "player",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const contactInfo = [
    {
      icon: Mail,
      label: t('pages.contact.info.email'),
      value: "contact@spovio.net",
      href: "mailto:contact@spovio.net",
    },
    {
      icon: Phone,
      label: t('pages.contact.info.phone'),
      value: "+216 50 988 787",
      href: "tel:+21650988787",
    },
    {
      icon: MapPin,
      label: t('pages.contact.info.address'),
      value: "Sousse, Tunisie",
      href: "#",
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await api.post('/support/contact', formData);

      toast({
        title: t('pages.contact.form.success'),
        description: t('pages.contact.form.messageSentDesc'),
      });

      setFormData({
        name: "",
        email: "",
        company: "",
        type: "player",
        message: "",
      });
    } catch (error: any) {
      toast({
        title: t('modals.common.error'),
        description: error.message || t('pages.contact.form.error'),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const typeButton = (type: "player" | "club", Icon: typeof User, label: string) => {
    const on = formData.type === type;
    return (
      <button
        type="button"
        onClick={() => setFormData({ ...formData, type })}
        aria-pressed={on}
        className={`h-14 rounded-md border-2 px-4 flex items-center gap-3 text-left font-semibold transition-colors ${on ? "border-cyan-spovio bg-cyan-spovio/10 text-ink" : "border-night-line text-night-soft hover:text-ink hover:border-night-soft"}`}
      >
        <Icon className={`w-5 h-5 ${on ? "text-cyan-ink" : ""}`} />
        {label}
      </button>
    );
  };

  return (
    <div className="font-public min-h-screen bg-night text-ink">
      <Navbar />
      <main>
        {/* En-tête */}
        <section className="relative overflow-hidden">
          <div className="absolute -top-40 right-0 w-[50rem] h-[50rem] rounded-full bg-cyan-spovio/10 blur-[160px] pointer-events-none" />
          <div className="relative mx-auto max-w-[1440px] px-5 sm:px-10 pt-28 pb-10 lg:pt-36 lg:pb-14">
            <h1 className="how-lines font-sport font-semibold text-[clamp(3.1rem,7vw,7rem)] leading-[0.95] tracking-[-0.055em]">
              <span><span>{t('pages.contact.title')}<span className="text-cyan-ink">.</span></span></span>
            </h1>
            <p className="mt-7 max-w-[36rem] text-lg md:text-xl leading-relaxed text-night-soft">
              {t('pages.contact.subtitle')}
            </p>
          </div>
        </section>

        {/* Formulaire + coordonnées */}
        <section className="pb-16 md:pb-24">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-10 grid gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="border-t border-night-line pt-8"
            >
              <h2 className="font-sport font-semibold tracking-[-0.03em] text-3xl">
                {t('pages.contact.form.title')}
              </h2>

              <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                {/* Joueur / Club */}
                <div className="grid grid-cols-2 gap-4">
                  {typeButton("player", User, t('pages.contact.form.type.player'))}
                  {typeButton("club", Building2, t('pages.contact.form.type.club'))}
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className={LABEL}>{t('pages.contact.form.name')}</label>
                    <Input
                      placeholder={t('pages.contact.form.namePlaceholder')}
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className={FIELD}
                      required
                    />
                  </div>
                  <div>
                    <label className={LABEL}>{t('pages.contact.form.email')}</label>
                    <Input
                      type="email"
                      placeholder={t('pages.contact.form.emailPlaceholder')}
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className={FIELD}
                      required
                    />
                  </div>
                </div>

                {formData.type === "club" && (
                  <div>
                    <label className={LABEL}>{t('pages.contact.form.company')}</label>
                    <Input
                      placeholder={t('pages.contact.form.companyPlaceholder')}
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      className={FIELD}
                    />
                  </div>
                )}

                <div>
                  <label className={LABEL}>{t('pages.contact.form.message')}</label>
                  <Textarea
                    placeholder={t('pages.contact.form.messagePlaceholder')}
                    rows={6}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className={`${FIELD} h-auto min-h-[10rem] py-3`}
                    required
                  />
                </div>

                <Button
                  type="submit"
                  className="home-btn w-full sm:w-auto !h-auto !text-lg gap-2 bg-cyan-spovio text-deep hover:bg-ink hover:text-night disabled:opacity-60"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    t('pages.contact.form.sending')
                  ) : (
                    <>
                      {t('pages.contact.form.submit')}
                      <Send className="w-5 h-5" />
                    </>
                  )}
                </Button>
              </form>
            </motion.div>

            {/* Coordonnées */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="space-y-12"
            >
              <div className="border-t border-night-line pt-8">
                <h2 className="font-sport font-semibold tracking-[-0.03em] text-3xl">
                  {t('pages.contact.info.title')}
                </h2>
                <ul className="mt-6 border-t border-night-line">
                  {contactInfo.map((info, index) => (
                    <li key={index} className="border-b border-night-line">
                      <a href={info.href} className="group flex items-center gap-5 py-5">
                        <span className="w-12 h-12 rounded-xl border-2 border-night-line flex items-center justify-center text-cyan-ink transition-colors group-hover:border-cyan-spovio">
                          <info.icon className="w-5 h-5" />
                        </span>
                        <span>
                          <span className="block text-sm text-night-soft">{info.label}</span>
                          <span className="block font-sport font-semibold text-xl tracking-[-0.01em] group-hover:text-cyan-ink transition-colors">{info.value}</span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Démo */}
              <div className="dark rounded-2xl bg-night-card ring-1 ring-night-line p-7 md:p-8 text-ink relative overflow-hidden">
                <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-cyan-spovio/15 blur-3xl pointer-events-none" />
                <MessageSquare className="relative w-9 h-9 text-cyan-ink" />
                <h3 className="relative mt-5 font-sport font-semibold tracking-[-0.02em] text-2xl">
                  {t('pages.contact.info.demo.title')}
                </h3>
                <p className="relative mt-3 text-night-soft">
                  {t('pages.contact.info.demo.description')}
                </p>
                <Button className="relative mt-6 home-btn !min-h-[48px] !h-auto !text-base gap-2 bg-cyan-spovio text-deep hover:bg-white">
                  {t('pages.contact.info.demo.cta')}
                  <Send className="w-4 h-4" />
                </Button>
              </div>

              {/* FAQ */}
              <div className="border-t border-night-line pt-6">
                <h3 className="font-sport font-semibold tracking-[-0.02em] text-xl">
                  {t('pages.contact.info.faq.title')}
                </h3>
                <p className="mt-2 text-night-soft">
                  {t('pages.contact.info.faq.description')}
                </p>
              </div>
            </motion.div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default ContactPage;
