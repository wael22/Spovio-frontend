import { ChevronLeft, Activity } from 'lucide-react';

import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { MetricsTabs, TabType } from '@/components/ai-analytics/MetricsTabs';

interface MatchHeaderProps {
  matchTitle?: string;
  location?: string;
  duration?: string;
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  /** analyse-navbar : décalé sous la barre du site (h-16) quand elle est affichée */
  belowNavbar?: boolean;
}

export function MatchHeader({
  matchTitle = "Match",
  location = "",
  duration = "",
  activeTab,
  onTabChange,
  belowNavbar = false
}: MatchHeaderProps) {
  const navigate = useNavigate();

  return (
    <motion.header
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={`fixed ${belowNavbar ? "top-16 z-40" : "top-0 z-50"} left-0 right-0 bg-card/95 backdrop-blur-md border-b border-border/80 shadow-md pt-2.5 pb-1 px-3 sm:px-8`}
    >
      <div className="max-w-7xl mx-auto space-y-2">
        {/* Row 1: Back + Match Title & Details */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button 
              onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/dashboard'))}
              className="p-1.5 hover:bg-accent hover:text-accent-foreground rounded-full transition-colors cursor-pointer text-foreground shrink-0"
              aria-label="Retour"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-primary shrink-0" />
                <h1 className="font-extrabold text-base sm:text-xl tracking-tight text-foreground truncate">
                  {matchTitle}
                </h1>
              </div>
              {(location || duration) && (
                <p className="text-xs text-muted-foreground truncate pl-6">
                  {[location, duration].filter(Boolean).join(' • ')}
                </p>
              )}
            </div>

          </div>
        </div>

        {/* Row 2: Statistics Categories Selection Tabs embedded in topbar */}
        <MetricsTabs
          activeTab={activeTab}
          onTabChange={onTabChange}
          embeddedInHeader={true}
        />
      </div>
    </motion.header>
  );
}
