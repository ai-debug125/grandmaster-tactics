import React from 'react';
import {
  Swords,
  BookOpen,
  BarChart3,
  Flame,
  Volume2,
  VolumeX,
  Settings,
  Crown,
} from 'lucide-react';

export type NavTab = 'puzzles' | 'tutorials' | 'analytics';

interface NavShellProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  rating: number;
  streak: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'puzzles', label: 'Puzzles', icon: Swords },
  { id: 'tutorials', label: 'Tutorials', icon: BookOpen },
  { id: 'analytics', label: 'Progress', icon: BarChart3 },
];

export const NavShell: React.FC<NavShellProps> = ({
  activeTab,
  onTabChange,
  rating,
  streak,
  soundEnabled,
  onToggleSound,
  onOpenSettings,
  children,
}) => {
  return (
    <div className="min-h-screen study-backdrop text-[#f5f2eb] flex flex-col">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#0f1218]/90 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onTabChange('puzzles')}
            className="flex items-center gap-2.5 text-left group min-h-[44px]"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#d4a259] to-[#9b6c2c] text-[#0f1218] shadow-md shadow-[#d4a259]/20 group-hover:scale-105 transition-transform">
              <Crown className="h-5 w-5" strokeWidth={2.2} />
            </div>
            <div className="leading-tight">
              <span className="font-serif-display text-base sm:text-lg font-semibold tracking-tight text-[#f5f2eb] block">
                Grandmaster Study
              </span>
              <span className="hidden sm:block text-[11px] text-[#a1a8b8] tracking-wide">
                Tactical Chess Academy
              </span>
            </div>
          </button>

          {/* Desktop Navigation Tabs */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 rounded-xl bg-white/[0.04] p-1 border border-white/[0.06]"
          >
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onTabChange(id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all min-h-[40px] ${
                    active
                      ? 'bg-[#d4a259] text-[#0f1218] shadow-sm shadow-[#d4a259]/30 font-semibold'
                      : 'text-[#a1a8b8] hover:text-[#f5f2eb] hover:bg-white/[0.05]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Status Badges & Quick Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Rating Pill */}
            <button
              type="button"
              onClick={() => onTabChange('analytics')}
              title="Tactical Rating"
              className="flex items-center gap-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.09] border border-[#d4a259]/25 px-2.5 sm:px-3 py-1.5 min-h-[36px] transition-colors"
            >
              <span className="h-2 w-2 rounded-full bg-[#d4a259]" />
              <span className="font-mono-code text-xs sm:text-sm font-semibold text-[#f5f2eb]">
                {rating}
              </span>
            </button>

            {/* Streak Pill */}
            <button
              type="button"
              onClick={() => onTabChange('analytics')}
              title="Current Solve Streak"
              className={`flex items-center gap-1 rounded-full border px-2 sm:px-2.5 py-1.5 min-h-[36px] transition-colors ${
                streak > 0
                  ? 'bg-amber-500/12 border-amber-400/30 text-amber-300'
                  : 'bg-white/[0.04] border-white/[0.08] text-[#a1a8b8]'
              }`}
            >
              <Flame className={`h-3.5 w-3.5 ${streak > 0 ? 'fill-amber-400 text-amber-400' : ''}`} />
              <span className="font-mono-code text-xs sm:text-sm font-semibold">{streak}</span>
            </button>

            {/* Sound Mute Toggle */}
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute board sounds' : 'Enable board sounds'}
              title={soundEnabled ? 'Sound On' : 'Sound Muted'}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-[#d5d8e0] transition-colors"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4 text-[#d4a259]" /> : <VolumeX className="h-4 w-4 text-[#858d9e]" />}
            </button>

            {/* Settings Button */}
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Open study settings"
              title="Board & Study Settings"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-[#d5d8e0] transition-colors"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-3 sm:px-6 pt-4 sm:pt-6 pb-24 md:pb-10">
        {children}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-white/[0.09] bg-[#0f1218]/95 backdrop-blur-lg pb-safe"
      >
        <div className="grid grid-cols-3 h-16 max-w-md mx-auto px-2">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl my-1 transition-colors min-h-[48px] ${
                  active ? 'text-[#d4a259]' : 'text-[#8e96a8] hover:text-[#f5f2eb]'
                }`}
              >
                <div
                  className={`flex items-center justify-center rounded-full px-3.5 py-1 transition-colors ${
                    active ? 'bg-[#d4a259]/18' : ''
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className={`text-[11px] font-medium ${active ? 'font-semibold' : ''}`}>
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default NavShell;
