import { useState, useCallback } from 'react';
import {
  Map,
  Target,
  CandlestickChart,
  Compass,
  MessageCircle,
  ExternalLink,
} from 'lucide-react';
import {
  LocalStudyState,
  ExperienceMode,
  StrategyEntry,
  MAX_COMPLETED_STEPS,
  MAX_SAVED_TOOLS,
  MAX_NOTES_LEN,
  MAX_STRATEGY_ENTRIES,
  loadLocalStudyState,
  saveLocalStudyState,
} from './lib/clientSession';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppLogoMark } from './components/AppLogo';
import { RoadmapView } from './components/RoadmapView';
import { StrategyBuilderView } from './components/StrategyBuilderView';
import { PatternsView } from './components/PatternsView';
import { ToolsView } from './components/ToolsView';
import { ChatView } from './components/ChatView';

type TabId = 'roadmap' | 'strategy' | 'patterns' | 'tools' | 'chat';

const NAV_ITEMS: { id: TabId; label: string; icon: typeof Map }[] = [
  { id: 'roadmap', label: 'Roadmap', icon: Map },
  { id: 'strategy', label: 'Workbench', icon: Target },
  { id: 'patterns', label: 'Patterns', icon: CandlestickChart },
  { id: 'tools', label: 'Tools', icon: Compass },
  { id: 'chat', label: 'Chat', icon: MessageCircle },
];

function DualModeToggle({
  mode,
  onChange,
}: {
  mode: ExperienceMode;
  onChange: (next: ExperienceMode) => void;
}) {
  return (
    <div
      className="inline-flex items-center p-0.5 rounded-xl bg-[#F1F5F9] border border-[#E5E7EB] shrink-0"
      role="group"
      aria-label="Experience mode"
    >
      <button
        type="button"
        onClick={() => onChange('beginner')}
        aria-pressed={mode === 'beginner'}
        className={`px-2.5 sm:px-3 min-h-[32px] rounded-lg text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap ${
          mode === 'beginner'
            ? 'bg-[#0F766E] text-white shadow-sm'
            : 'text-[#5B6472] hover:text-[#111827]'
        }`}
      >
        <span className="sm:hidden">Beginner</span>
        <span className="hidden sm:inline">Beginner Friendly</span>
      </button>
      <button
        type="button"
        onClick={() => onChange('pro')}
        aria-pressed={mode === 'pro'}
        className={`px-2.5 sm:px-3 min-h-[32px] rounded-lg text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap ${
          mode === 'pro'
            ? 'bg-[#111827] text-white shadow-sm'
            : 'text-[#5B6472] hover:text-[#111827]'
        }`}
      >
        <span className="sm:hidden">Pro</span>
        <span className="hidden sm:inline">Advanced Pro</span>
      </button>
    </div>
  );
}

function CandlePathApp() {
  const [activeTab, setActiveTab] = useState<TabId>('roadmap');
  const [studyState, setStudyState] = useState<LocalStudyState>(() => loadLocalStudyState());

  const updateState = useCallback(
    (updater: (prev: LocalStudyState) => LocalStudyState) => {
      setStudyState((prev) => {
        const next = updater(prev);
        saveLocalStudyState(next);
        return next;
      });
    },
    [],
  );

  const handleSetMode = useCallback(
    (nextMode: ExperienceMode) => {
      updateState((prev) => ({ ...prev, experienceMode: nextMode }));
    },
    [updateState],
  );

  const handleToggleStep = useCallback(
    async (stepId: string) => {
      updateState((prev) => {
        const exists = prev.completedSteps.includes(stepId);
        const completedSteps = exists
          ? prev.completedSteps.filter((id) => id !== stepId)
          : [...prev.completedSteps, stepId].slice(0, MAX_COMPLETED_STEPS);
        return { ...prev, completedSteps };
      });
    },
    [updateState],
  );

  const handleSaveNotes = useCallback(
    async (nextNotes: string) => {
      updateState((prev) => ({
        ...prev,
        notes: nextNotes.slice(0, MAX_NOTES_LEN),
      }));
    },
    [updateState],
  );

  const handleToggleSaveTool = useCallback(
    async (toolId: string) => {
      updateState((prev) => {
        const exists = prev.savedToolIds.includes(toolId);
        const savedToolIds = exists
          ? prev.savedToolIds.filter((id) => id !== toolId)
          : [...prev.savedToolIds, toolId].slice(0, MAX_SAVED_TOOLS);
        return { ...prev, savedToolIds };
      });
    },
    [updateState],
  );

  const handleSaveStrategyEntry = useCallback(
    (entry: StrategyEntry) => {
      updateState((prev) => {
        const idx = prev.strategyJournal.findIndex((item) => item.id === entry.id);
        const strategyJournal =
          idx >= 0
            ? prev.strategyJournal.map((item) => (item.id === entry.id ? entry : item))
            : [entry, ...prev.strategyJournal].slice(0, MAX_STRATEGY_ENTRIES);
        return { ...prev, strategyJournal };
      });
    },
    [updateState],
  );

  const handleDeleteStrategyEntry = useCallback(
    (id: string) => {
      updateState((prev) => ({
        ...prev,
        strategyJournal: prev.strategyJournal.filter((item) => item.id !== id),
      }));
    },
    [updateState],
  );

  const handleUpdateEphemeralHours = useCallback(
    (hours: number) => {
      const bounded = Math.min(Math.max(Math.round(hours), 0), 168);
      updateState((prev) => ({ ...prev, ephemeralMediaHours: bounded }));
    },
    [updateState],
  );

  const handleChanged = useCallback(
    (nextHandle: string) => {
      updateState((prev) => ({ ...prev, handle: nextHandle }));
    },
    [updateState],
  );

  const mode = studyState.experienceMode;

  return (
    <div className="min-h-screen bg-[#F6F7F9] flex flex-col">
      {/* Top Bar: high-contrast price-flow icon, nav, prominent Dual Mode toggle */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-white/95 backdrop-blur-md border-b border-[#E5E7EB]">
        <div className="max-w-6xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-5">
          <button
            type="button"
            onClick={() => setActiveTab('roadmap')}
            className="inline-flex items-center gap-2 text-base sm:text-lg font-bold tracking-tight text-[#111827] font-display whitespace-nowrap shrink-0"
          >
            <AppLogoMark className="w-7 h-7 sm:w-8 sm:h-8" />
            <span>CandlePath</span>
          </button>

          <nav
            className="hidden lg:flex items-center gap-5 text-sm font-medium"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1.5 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    active
                      ? 'text-[#111827] border-[#0F766E] font-semibold'
                      : 'text-[#5B6472] border-transparent hover:text-[#111827]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <DualModeToggle mode={mode} onChange={handleSetMode} />
            <a
              href="https://www.tradingview.com/chart/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open TradingView chart"
              className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 min-h-[36px] rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span className="hidden sm:inline">TradingView</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </header>

      {/* Main scrollable content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-24 lg:pb-12">
        {activeTab === 'roadmap' && (
          <RoadmapView
            mode={mode}
            completedSteps={studyState.completedSteps}
            notes={studyState.notes}
            onToggleStep={handleToggleStep}
            onSaveNotes={handleSaveNotes}
            onOpenPatterns={() => {
              setActiveTab('patterns');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenStrategy={() => {
              setActiveTab('strategy');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
        {activeTab === 'strategy' && (
          <StrategyBuilderView
            mode={mode}
            completedSteps={studyState.completedSteps}
            journal={studyState.strategyJournal}
            onToggleStep={handleToggleStep}
            onSaveEntry={handleSaveStrategyEntry}
            onDeleteEntry={handleDeleteStrategyEntry}
            onBackToRoadmap={() => {
              setActiveTab('roadmap');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
        {activeTab === 'patterns' && <PatternsView mode={mode} />}
        {activeTab === 'tools' && (
          <ToolsView
            mode={mode}
            savedToolIds={studyState.savedToolIds}
            onToggleSaveTool={handleToggleSaveTool}
          />
        )}
        {activeTab === 'chat' && (
          <ChatView
            handle={studyState.handle}
            avatarColor={studyState.avatarColor}
            ephemeralMediaHours={studyState.ephemeralMediaHours}
            onUpdateEphemeralHours={handleUpdateEphemeralHours}
            onHandleChanged={handleChanged}
          />
        )}
      </main>

      {/* Mobile & Tablet Bottom Tab Bar (5 tabs) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5E7EB] pb-safe"
      >
        <div className="grid grid-cols-5 h-14 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active ? 'text-[#0F766E]' : 'text-[#5B6472]'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} />
                <span className="text-[10px] sm:text-[11px] font-medium tracking-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CandlePathApp />
    </ErrorBoundary>
  );
}
