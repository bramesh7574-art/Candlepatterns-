import { useState, useMemo } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Save,
  Trash2,
  RotateCcw,
  Copy,
  CheckCheck,
  ChevronDown,
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Layers,
  Target,
} from 'lucide-react';
import {
  CANDLESTICK_PATTERNS,
  TRADINGVIEW_SYMBOLS,
  TIMEFRAME_OPTIONS,
  buildTradingViewChartUrl,
} from '../data/tradingData';
import {
  STRATEGY_PROGRESSION_SETUPS,
  STRATEGY_PROGRESSION_GROUPS,
  ProgressionStageGroup,
  StrategyProgressionSetup,
} from '../data/strategyProgression';
import { CandlestickPatternSvg, RoadmapSvgPreview } from './CandlestickSvg';
import type {
  ExperienceMode,
  StrategyEntry,
  StrategyEmotion,
  StrategyOutcome,
} from '../lib/clientSession';

interface StrategyBuilderViewProps {
  mode: ExperienceMode;
  completedSteps: string[];
  journal: StrategyEntry[];
  onToggleStep: (stepId: string) => Promise<void>;
  onSaveEntry: (entry: StrategyEntry) => void;
  onDeleteEntry: (id: string) => void;
  onBackToRoadmap: () => void;
}

const WORKFLOW_STEPS = [
  { id: 1, short: '1. Context', title: 'Context Reading' },
  { id: 2, short: '2. Confluence', title: 'Trend Confluence' },
  { id: 3, short: '3. Setup', title: 'Setup Identification' },
  { id: 4, short: '4. Journal', title: 'Post-Trade Journaling' },
] as const;

const CONFLUENCE_ITEMS = [
  {
    id: 'htf-aligned',
    beginner: 'Higher timeframe moves in the same direction',
    pro: 'HTF market structure aligned (HH/HL or LH/LL)',
  },
  {
    id: 'key-zone',
    beginner: 'Price is reacting at a clear floor or ceiling',
    pro: 'Clean S/R level or liquidity sweep validated on HTF',
  },
  {
    id: 'candle-close',
    beginner: 'The signal candle has fully closed',
    pro: 'Confirmation bar closed beyond trigger level (no intra-bar chasing)',
  },
  {
    id: 'volume-momentum',
    beginner: 'Trading activity looks healthy, not sleepy',
    pro: 'Relative volume / momentum supports directional expansion',
  },
  {
    id: 'rr-valid',
    beginner: 'Potential reward is at least 2x the risk',
    pro: 'Net reward-to-risk >= 2.0R after realistic stop buffer',
  },
  {
    id: 'catalyst-clear',
    beginner: 'No surprise big news right before entering',
    pro: 'Macro calendar & spread/slippage conditions clear',
  },
] as const;

const REGIME_OPTIONS: StrategyEntry['regime'][] = [
  'Uptrend',
  'Downtrend',
  'Range / Chop',
  'Breakout Expansion',
];

const ZONE_OPTIONS: StrategyEntry['zone'][] = [
  'At Support',
  'At Resistance',
  'Mid-Range (Wait)',
  'Fresh High / Low',
];

const OUTCOME_OPTIONS: StrategyOutcome[] = [
  'Pending',
  'Followed Rules (Win)',
  'Followed Rules (Loss)',
  'Broke Rules',
  'Skipped Correctly',
];

const EMOTION_OPTIONS: StrategyEmotion[] = [
  'Calm',
  'Patient',
  'Hesitant',
  'FOMO',
  'Revenge',
];

function createDraftId(): string {
  return `plan-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function SetupBiasTag({ bias }: { bias: StrategyProgressionSetup['bias'] }) {
  if (bias === 'Bullish') {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#0F766E]">
        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
        Bullish
      </span>
    );
  }
  if (bias === 'Bearish') {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#B42318]">
        <ArrowDownRight className="w-3.5 h-3.5 shrink-0" />
        Bearish
      </span>
    );
  }
  if (bias === 'Indecision') {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#475569]">
        <Minus className="w-3.5 h-3.5 shrink-0" />
        Indecision
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#111827]">
      Foundation
    </span>
  );
}

export function StrategyBuilderView({
  mode,
  completedSteps,
  journal,
  onToggleStep,
  onSaveEntry,
  onDeleteEntry,
  onBackToRoadmap,
}: StrategyBuilderViewProps) {
  const isPro = mode === 'pro';

  // Dedicated page view switcher — defaults directly to all 28 sequential setups
  const [subView, setSubView] = useState<'setups' | 'planner'>('setups');
  const [groupFilter, setGroupFilter] = useState<'All' | ProgressionStageGroup>('All');
  // Independent Step 1 (Setup), Step 2 (Key Levels), Step 3 (Outcome) state per setup card
  const [cardPhases, setCardPhases] = useState<Record<string, [boolean, boolean, boolean]>>({});

  function getCardPhases(setupId: string, isDone: boolean): [boolean, boolean, boolean] {
    if (cardPhases[setupId]) return cardPhases[setupId];
    return isDone ? [true, true, true] : [true, false, false];
  }

  function toggleCardPhase(setupId: string, idx: 0 | 1 | 2, isDone: boolean) {
    setCardPhases((prev) => {
      const current = prev[setupId] ?? (isDone ? [true, true, true] : [true, false, false]);
      const next: [boolean, boolean, boolean] = [current[0], current[1], current[2]];
      next[idx] = !next[idx];
      return { ...prev, [setupId]: next };
    });
  }

  // 4-step workflow state
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Step 1: Context Reading
  const [symbol, setSymbol] = useState(TRADINGVIEW_SYMBOLS[0].symbol);
  const [htf, setHtf] = useState('D');
  const [ltf, setLtf] = useState('60');
  const [regime, setRegime] = useState<StrategyEntry['regime']>('Uptrend');
  const [zone, setZone] = useState<StrategyEntry['zone']>('At Support');
  const [newsClear, setNewsClear] = useState(true);

  // Step 2: Trend Confluence
  const [confluences, setConfluences] = useState<string[]>([
    'htf-aligned',
    'key-zone',
    'catalyst-clear',
  ]);

  // Step 3: Setup Identification
  const [patternId, setPatternId] = useState('bullish-engulfing');
  const [direction, setDirection] = useState<'Long' | 'Short'>('Long');
  const [entryPrice, setEntryPrice] = useState('100');
  const [stopPrice, setStopPrice] = useState('97');
  const [targetPrice, setTargetPrice] = useState('106');
  const [invalidation, setInvalidation] = useState(
    'Price closes cleanly below the setup support wick.',
  );

  // Step 4: Post-Trade Journaling
  const [outcome, setOutcome] = useState<StrategyOutcome>('Pending');
  const [adherence, setAdherence] = useState(4);
  const [emotion, setEmotion] = useState<StrategyEmotion>('Calm');
  const [reflection, setReflection] = useState('');
  const [lesson, setLesson] = useState('');

  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedPlan, setCopiedPlan] = useState(false);
  const [expandedJournalId, setExpandedJournalId] = useState<string | null>(null);

  const completedProgressionCount = STRATEGY_PROGRESSION_SETUPS.filter((s) =>
    completedSteps.includes(s.id),
  ).length;
  const progressionPct = Math.round(
    (completedProgressionCount / STRATEGY_PROGRESSION_SETUPS.length) * 100,
  );

  const visibleSetups = useMemo(
    () =>
      groupFilter === 'All'
        ? STRATEGY_PROGRESSION_SETUPS
        : STRATEGY_PROGRESSION_SETUPS.filter((s) => s.group === groupFilter),
    [groupFilter],
  );

  const selectedPattern =
    CANDLESTICK_PATTERNS.find((p) => p.id === patternId) || CANDLESTICK_PATTERNS[0];

  const confluenceScore = Math.round((confluences.length / CONFLUENCE_ITEMS.length) * 100);
  const confluenceTier =
    confluences.length >= 5
      ? { label: 'High-Quality', color: 'text-[#0F766E]', bar: 'bg-[#0F766E]' }
      : confluences.length >= 4
        ? { label: 'Tradable', color: 'text-[#0F766E]', bar: 'bg-[#0F766E]' }
        : confluences.length >= 2
          ? { label: 'Developing', color: 'text-[#B45309]', bar: 'bg-[#D97706]' }
          : { label: 'Weak — Wait', color: 'text-[#B42318]', bar: 'bg-[#B42318]' };

  const metrics = useMemo(() => {
    const e = parseFloat(entryPrice);
    const s = parseFloat(stopPrice);
    const t = parseFloat(targetPrice);
    if (!Number.isFinite(e) || !Number.isFinite(s) || !Number.isFinite(t) || e <= 0 || s <= 0 || t <= 0) {
      return null;
    }
    const riskDist = direction === 'Long' ? e - s : s - e;
    const rewardDist = direction === 'Long' ? t - e : e - t;
    if (riskDist <= 0 || rewardDist <= 0) {
      return { valid: false as const, riskDist, rewardDist };
    }
    const rr = rewardDist / riskDist;
    const stopPct = (riskDist / e) * 100;
    const targetPct = (rewardDist / e) * 100;
    const breakevenWinPct = (1 / (1 + rr)) * 100;
    return {
      valid: true as const,
      rr,
      riskDist,
      rewardDist,
      stopPct,
      targetPct,
      breakevenWinPct,
    };
  }, [direction, entryPrice, stopPrice, targetPrice]);

  const journalStats = useMemo(() => {
    if (journal.length === 0) return null;
    const avgAdherence = journal.reduce((acc, j) => acc + j.adherence, 0) / journal.length;
    const rrValues = journal
      .map((j) => {
        const risk = j.direction === 'Long' ? j.entry - j.stop : j.stop - j.entry;
        const reward = j.direction === 'Long' ? j.target - j.entry : j.entry - j.target;
        return risk > 0 && reward > 0 ? reward / risk : null;
      })
      .filter((v): v is number => v !== null);
    const avgRR = rrValues.length > 0 ? rrValues.reduce((a, b) => a + b, 0) / rrValues.length : 0;
    const ruleFollowers = journal.filter(
      (j) =>
        j.outcome === 'Followed Rules (Win)' ||
        j.outcome === 'Followed Rules (Loss)' ||
        j.outcome === 'Skipped Correctly',
    ).length;
    const reviewed = journal.filter((j) => j.outcome !== 'Pending').length;
    const adherenceRate = reviewed > 0 ? Math.round((ruleFollowers / reviewed) * 100) : null;
    return { avgAdherence, avgRR, adherenceRate, total: journal.length };
  }, [journal]);

  function openSetupInPlanner(setup: StrategyProgressionSetup) {
    setEditingId(null);
    const matchedSymbol = TRADINGVIEW_SYMBOLS.find((sym) => sym.symbol === setup.tvSymbol);
    if (matchedSymbol) setSymbol(matchedSymbol.symbol);
    setLtf(setup.tvInterval === 'W' ? 'D' : setup.tvInterval);
    if (setup.patternId) setPatternId(setup.patternId);
    if (setup.bias === 'Bearish') {
      setDirection('Short');
      setRegime('Downtrend');
      setZone('At Resistance');
      setEntryPrice('100');
      setStopPrice('103');
      setTargetPrice('94');
    } else {
      setDirection('Long');
      setRegime('Uptrend');
      setZone('At Support');
      setEntryPrice('100');
      setStopPrice('97');
      setTargetPrice('106');
    }
    setInvalidation(setup.invalidationRule);
    setStep(1);
    setSubView('planner');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toggleConfluence(id: string) {
    setConfluences((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function applyPreset(preset: 'bounce' | 'pullback') {
    if (preset === 'bounce') {
      setSymbol('AMEX:SPY');
      setHtf('D');
      setLtf('60');
      setRegime('Range / Chop');
      setZone('At Support');
      setNewsClear(true);
      setPatternId('hammer-reversal');
      setDirection('Long');
      setEntryPrice('100');
      setStopPrice('97.5');
      setTargetPrice('105.5');
      setInvalidation('Candle closes below the Hammer lower wick at 97.50.');
      setConfluences(['key-zone', 'candle-close', 'rr-valid', 'catalyst-clear']);
    } else {
      setSymbol('NASDAQ:QQQ');
      setHtf('D');
      setLtf('240');
      setRegime('Uptrend');
      setZone('At Support');
      setNewsClear(true);
      setPatternId('bullish-engulfing');
      setDirection('Long');
      setEntryPrice('420');
      setStopPrice('414');
      setTargetPrice('434');
      setInvalidation('A 4H close drops below the engulfing bar low at 414.00.');
      setConfluences(['htf-aligned', 'key-zone', 'candle-close', 'volume-momentum', 'rr-valid']);
    }
  }

  function resetBuilder() {
    setEditingId(null);
    setStep(1);
    setReflection('');
    setLesson('');
    setOutcome('Pending');
    setEmotion('Calm');
    setAdherence(4);
  }

  function loadEntryIntoBuilder(entry: StrategyEntry) {
    setEditingId(entry.id);
    setSymbol(entry.symbol);
    setHtf(entry.htf);
    setLtf(entry.ltf);
    setRegime(entry.regime);
    setZone(entry.zone);
    setNewsClear(entry.newsClear);
    setConfluences(entry.confluences);
    setPatternId(entry.patternId);
    setDirection(entry.direction);
    setEntryPrice(String(entry.entry));
    setStopPrice(String(entry.stop));
    setTargetPrice(String(entry.target));
    setInvalidation(entry.invalidation);
    setOutcome(entry.outcome);
    setAdherence(entry.adherence);
    setEmotion(entry.emotion);
    setReflection(entry.reflection);
    setLesson(entry.lesson);
    setStep(4);
    setSubView('planner');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSavePlan() {
    const e = parseFloat(entryPrice) || 0;
    const s = parseFloat(stopPrice) || 0;
    const t = parseFloat(targetPrice) || 0;
    const newEntry: StrategyEntry = {
      id: editingId ?? createDraftId(),
      createdAt: editingId
        ? journal.find((j) => j.id === editingId)?.createdAt || new Date().toISOString()
        : new Date().toISOString(),
      symbol,
      htf,
      ltf,
      regime,
      zone,
      newsClear,
      confluences,
      patternId,
      direction,
      entry: e,
      stop: s,
      target: t,
      invalidation: invalidation.trim() || 'Stop-loss hit.',
      outcome,
      adherence,
      emotion,
      reflection: reflection.trim(),
      lesson: lesson.trim(),
    };
    onSaveEntry(newEntry);
    setEditingId(newEntry.id);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  }

  async function handleCopyPlanSummary() {
    const rrText = metrics?.valid ? `${metrics.rr.toFixed(2)}R` : 'n/a';
    const text = [
      `CandlePath Analysis Workbench — ${symbol} (${htf}/${ltf})`,
      `Context: ${regime} · ${zone} · News clear: ${newsClear ? 'Yes' : 'No'}`,
      `Confluence: ${confluences.length}/6 (${confluenceScore}%)`,
      `Setup: ${direction} ${selectedPattern.name} | Entry ${entryPrice} | Stop ${stopPrice} | Target ${targetPrice} (${rrText})`,
      `Invalidation: ${invalidation}`,
      `Outcome: ${outcome} · Adherence: ${adherence}/5 · Mindset: ${emotion}`,
      lesson ? `Lesson: ${lesson}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPlan(true);
      window.setTimeout(() => setCopiedPlan(false), 2000);
    } catch {
      // clipboard unavailable
    }
  }

  const htfLabel = TIMEFRAME_OPTIONS.find((t) => t.value === htf)?.label || htf;
  const ltfLabel = TIMEFRAME_OPTIONS.find((t) => t.value === ltf)?.label || ltf;
  const chartUrl = buildTradingViewChartUrl(symbol, ltf);

  const stepPreviewStates = [
    confluences.includes('key-zone') || confluences.length >= 1,
    confluences.includes('htf-aligned') || confluences.includes('volume-momentum'),
    Boolean(metrics?.valid) && confluences.includes('candle-close'),
  ];

  return (
    <div className="space-y-6">
      {/* Dedicated Analysis Workbench Page Header */}
      <section className="bg-white border border-[#E5E7EB] rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <button
              type="button"
              onClick={onBackToRoadmap}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] hover:text-[#115E59] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Roadmap
            </button>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] text-balance">
              Analysis Workbench
            </h1>
            <p className="text-sm text-[#5B6472] leading-relaxed">
              {isPro
                ? 'Individual cards for all 28 sequential setups with interactive BEFORE / SETUP / LOCKED phase toggles, execution protocols, and a 4-stage journal.'
                : 'Explore all 28 pattern setups as individual cards with concise takeaways and interactive Step 1, Step 2, and Step 3 chart breakdowns.'}
            </p>
          </div>

          <div className="shrink-0 sm:text-right">
            <div className="font-mono text-2xl font-bold text-[#111827] tabular-nums">
              {completedProgressionCount}/28
            </div>
            <div className="text-xs text-[#5B6472] tabular-nums">
              {progressionPct}% sequence complete
            </div>
          </div>
        </div>

        {/* Cumulative 28-step progress bar */}
        <div
          className="h-2 w-full rounded-full bg-[#F1F5F9] overflow-hidden"
          role="progressbar"
          aria-valuenow={progressionPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full bg-[#0F766E] rounded-full transition-transform duration-300 origin-left"
            style={{ transform: `scaleX(${Math.max(progressionPct, 0) / 100})` }}
          />
        </div>

        {/* Dedicated view switcher */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 pt-1"
        >
          <div
            className="inline-flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-xl"
            role="tablist"
            aria-label="Analysis Workbench views"
          >
            <button
              type="button"
              role="tab"
              aria-selected={subView === 'setups'}
              onClick={() => setSubView('setups')}
              className={`inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                subView === 'setups'
                  ? 'bg-[#111827] text-white shadow-sm'
                  : 'text-[#5B6472] hover:text-[#111827]'
              }`}
            >
              <Layers className="w-4 h-4 shrink-0" />
              28 Sequential Setups
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subView === 'planner'}
              onClick={() => setSubView('planner')}
              className={`inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                subView === 'planner'
                  ? 'bg-[#0F766E] text-white shadow-sm'
                  : 'text-[#5B6472] hover:text-[#111827]'
              }`}
            >
              <Target className="w-4 h-4 shrink-0" />
              4-Step Trade Planner
            </button>
          </div>

          {subView === 'planner' && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => applyPreset('pullback')}
                className="px-3 min-h-[38px] rounded-xl border border-[#E5E7EB] hover:bg-[#F8FAFC] text-xs font-semibold text-[#111827] transition-colors whitespace-nowrap"
              >
                Load Trend Pullback
              </button>
              <button
                type="button"
                onClick={() => applyPreset('bounce')}
                className="px-3 min-h-[38px] rounded-xl border border-[#E5E7EB] hover:bg-[#F8FAFC] text-xs font-semibold text-[#111827] transition-colors whitespace-nowrap"
              >
                Load Support Bounce
              </button>
            </div>
          )}
        </div>
      </section>

      {subView === 'setups' ? (
        <div className="space-y-5">
          {/* Cumulative stage cluster filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {STRATEGY_PROGRESSION_GROUPS.map((grp) => {
              const active = groupFilter === grp;
              const count =
                grp === 'All'
                  ? STRATEGY_PROGRESSION_SETUPS.length
                  : STRATEGY_PROGRESSION_SETUPS.filter((s) => s.group === grp).length;
              return (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setGroupFilter(grp)}
                  className={`px-3.5 min-h-[38px] rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0F766E] border-[#0F766E] text-white'
                      : 'bg-white border-[#E5E7EB] text-[#374151] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {grp} ({count})
                </button>
              );
            })}
          </div>

          {/* All 28 Pattern Setups — distinct individual cards with Step 1 / 2 / 3 breakdown toggles */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {visibleSetups.map((setup) => {
              const isDone = completedSteps.includes(setup.id);
              const phaseStates = getCardPhases(setup.id, isDone);
              const phaseSig = phaseStates.map((v) => (v ? '1' : '0')).join('');
              const sipStates = isDone
                ? [true, true, true, true, true]
                : [phaseStates[0], phaseStates[0], phaseStates[1], phaseStates[2], phaseStates[2]];
              const stepButtons: { idx: 0 | 1 | 2; label: string }[] = [
                { idx: 0, label: 'Step 1: Setup' },
                { idx: 1, label: 'Step 2: Key Levels' },
                { idx: 2, label: phaseStates[2] ? 'Step 3: Outcome' : 'Step 3: Check step 3' },
              ];
              const conciseDescription = isPro ? setup.proProtocol : setup.beginnerSummary;

              return (
                <article
                  key={setup.id}
                  id={setup.id}
                  className={`bg-white border rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 transition-colors ${
                    isDone ? 'border-[#0F766E]/45' : 'border-[#E5E7EB]'
                  }`}
                >
                  <div className="space-y-3">
                    {/* Card top metadata row */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs min-w-0">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg font-mono font-bold tabular-nums shrink-0 ${
                            isDone ? 'bg-[#0F766E] text-white' : 'bg-[#111827] text-white'
                          }`}
                        >
                          {isDone && <Check className="w-3 h-3 stroke-[2.5]" />}
                          #{setup.stepNumber}
                        </span>
                        <SetupBiasTag bias={setup.bias} />
                        <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
                        <span className="text-[#5B6472] truncate">{setup.group}</span>
                      </div>
                      <span className="text-[11px] font-mono text-[#5B6472] shrink-0">
                        {setup.buildsOn}
                      </span>
                    </div>

                    {/* Title + concise 2-line description */}
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-[#111827] leading-snug truncate">
                        {setup.title}
                      </h2>
                      <p className="mt-1 text-xs sm:text-sm text-[#5B6472] leading-relaxed line-clamp-2 min-h-[2.6rem]">
                        {conciseDescription}
                      </p>
                    </div>

                    {/* Individual chart showing exact BEFORE / SETUP / LOCKED or AFTER state */}
                    <div
                      key={`${setup.id}-${phaseSig}`}
                      className="overflow-hidden rounded-xl border border-[#E5E7EB] aspect-[420/248] bg-[#F8FAFC] chart-refresh"
                    >
                      {setup.svgPattern ? (
                        <CandlestickPatternSvg
                          kind={setup.svgPattern}
                          interactive
                          stepStates={phaseStates}
                        />
                      ) : setup.svgPreview ? (
                        <RoadmapSvgPreview
                          kind={setup.svgPreview}
                          stepStates={setup.svgPreview === 'sip' ? sipStates : phaseStates}
                        />
                      ) : null}
                    </div>

                    {/* Clear Step 1 / Step 2 / Step 3 breakdown indicators */}
                    <div
                      className="grid grid-cols-3 gap-1.5"
                      role="group"
                      aria-label={`${setup.title} breakdown steps`}
                    >
                      {stepButtons.map((btn) => {
                        const active = phaseStates[btn.idx];
                        return (
                          <button
                            key={btn.idx}
                            type="button"
                            onClick={() => toggleCardPhase(setup.id, btn.idx, isDone)}
                            aria-pressed={active}
                            className={`min-h-[36px] px-2 rounded-lg border text-[11px] font-semibold transition-colors truncate flex items-center justify-center gap-1 ${
                              active
                                ? btn.idx === 2
                                  ? 'bg-[#0F766E] border-[#0F766E] text-white'
                                  : 'bg-[#111827] border-[#111827] text-white'
                                : 'bg-[#F8FAFC] border-[#E5E7EB] text-[#475569] hover:bg-[#F1F5F9]'
                            }`}
                          >
                            {active && <Check className="w-3 h-3 shrink-0 stroke-[2.5]" />}
                            <span className="truncate">{btn.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Card actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#F1F5F9]">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCardPhases((prev) => ({
                            ...prev,
                            [setup.id]: isDone ? [true, false, false] : [true, true, true],
                          }));
                          void onToggleStep(setup.id);
                        }}
                        aria-pressed={isDone}
                        className={`inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                          isDone
                            ? 'bg-[#0F766E] border-[#0F766E] text-white'
                            : 'bg-white border-[#D1D5DB] text-[#111827] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        {isDone ? 'Done' : 'Mark done'}
                      </button>

                      <button
                        type="button"
                        onClick={() => openSetupInPlanner(setup)}
                        className="inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#111827] text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        <Target className="w-3.5 h-3.5 text-[#0F766E]" />
                        Plan
                      </button>
                    </div>

                    <a
                      href={setup.tvUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-mono font-medium text-[#5B6472] hover:text-[#111827] whitespace-nowrap"
                    >
                      {setup.tvSymbol}
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : (
        /* 4-Step Trade Planner + Saved Journal */
        <div className="space-y-6">
          {/* 4-Step progress switcher */}
          <div
            className="grid grid-cols-2 sm:grid-cols-4 gap-2"
            role="tablist"
            aria-label="Analysis Workbench workflow steps"
          >
            {WORKFLOW_STEPS.map((item) => {
              const active = step === item.id;
              const completed =
                (item.id === 1 && Boolean(symbol)) ||
                (item.id === 2 && confluences.length >= 4) ||
                (item.id === 3 && Boolean(metrics?.valid)) ||
                (item.id === 4 && (Boolean(reflection.trim()) || outcome !== 'Pending'));
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStep(item.id)}
                  className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border text-left transition-colors flex items-center justify-between gap-2 ${
                    active
                      ? 'bg-[#0F766E] border-[#0F766E] text-white'
                      : 'bg-white border-[#E5E7EB] text-[#111827] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <span className="text-xs sm:text-sm font-semibold truncate">{item.short}</span>
                  {completed && (
                    <Check
                      className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-[#0F766E]'}`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 bg-white border border-[#E5E7EB] rounded-2xl p-5 sm:p-6 space-y-5">
              {step === 1 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-lg font-bold text-[#111827]">Step 1: Context Reading</h2>
                    <p className="mt-1 text-sm text-[#5B6472]">
                      {isPro
                        ? 'Define the macro regime, anchor HTF structural location, and clear event risk before evaluating lower-timeframe triggers.'
                        : 'First look at the bigger picture. Good trades happen at clear locations—not in the middle of noisy sideways movement.'}
                    </p>
                  </div>

                  {!isPro && (
                    <ul className="rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] p-4 space-y-1.5 text-xs sm:text-sm text-[#374151]">
                      <li className="flex items-start gap-2">
                        <span className="text-[#0F766E] font-bold">•</span>
                        <span>Check the bigger timeframe first so you know who is in control.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#0F766E] font-bold">•</span>
                        <span>If price is stuck in the middle of a range, waiting is often the best trade.</span>
                      </li>
                    </ul>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label htmlFor="sb-symbol" className="block text-xs font-semibold text-[#5B6472] mb-1.5">
                        Market symbol
                      </label>
                      <select
                        id="sb-symbol"
                        value={symbol}
                        onChange={(e) => setSymbol(e.target.value)}
                        className="w-full min-h-[44px] px-3 rounded-xl border border-[#D1D5DB] bg-white text-sm font-mono text-[#111827]"
                      >
                        {TRADINGVIEW_SYMBOLS.map((item) => (
                          <option key={item.symbol} value={item.symbol}>
                            {item.label} ({item.market})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="sb-htf" className="block text-xs font-semibold text-[#5B6472] mb-1.5">
                        {isPro ? 'HTF Bias Frame' : 'Big-picture timeframe'}
                      </label>
                      <select
                        id="sb-htf"
                        value={htf}
                        onChange={(e) => setHtf(e.target.value)}
                        className="w-full min-h-[44px] px-3 rounded-xl border border-[#D1D5DB] bg-white text-sm font-mono text-[#111827]"
                      >
                        {TIMEFRAME_OPTIONS.map((tf) => (
                          <option key={tf.value} value={tf.value}>
                            {tf.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="sb-ltf" className="block text-xs font-semibold text-[#5B6472] mb-1.5">
                        {isPro ? 'LTF Execution Frame' : 'Entry timeframe'}
                      </label>
                      <select
                        id="sb-ltf"
                        value={ltf}
                        onChange={(e) => setLtf(e.target.value)}
                        className="w-full min-h-[44px] px-3 rounded-xl border border-[#D1D5DB] bg-white text-sm font-mono text-[#111827]"
                      >
                        {TIMEFRAME_OPTIONS.map((tf) => (
                          <option key={tf.value} value={tf.value}>
                            {tf.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-[#5B6472] mb-2">
                      {isPro ? 'Market Regime Classification' : 'What is the overall trend doing?'}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {REGIME_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setRegime(opt)}
                          className={`min-h-[44px] px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
                            regime === opt
                              ? 'bg-[#111827] border-[#111827] text-white'
                              : 'bg-white border-[#E5E7EB] text-[#374151] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-[#5B6472] mb-2">
                      {isPro ? 'Structural Location / Liquidity Zone' : 'Where is price sitting right now?'}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {ZONE_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setZone(opt)}
                          className={`min-h-[44px] px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
                            zone === opt
                              ? opt === 'Mid-Range (Wait)'
                                ? 'bg-[#B45309] border-[#B45309] text-white'
                                : 'bg-[#0F766E] border-[#0F766E] text-white'
                              : 'bg-white border-[#E5E7EB] text-[#374151] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                    {zone === 'Mid-Range (Wait)' && (
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-[#B45309] font-medium">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        Mid-range entries carry poor reward-to-risk. Consider waiting for support or resistance.
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setNewsClear((v) => !v)}
                    className="w-full p-4 rounded-xl border border-[#E5E7EB] hover:bg-[#FAFBFD] flex items-center justify-between gap-3 text-left transition-colors"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#111827]">
                        {isPro ? 'High-Impact Macro Event Window Clear' : 'Checked economic calendar for big news'}
                      </div>
                      <div className="text-xs text-[#5B6472]">
                        {newsClear
                          ? 'No immediate surprise volatility event flagged.'
                          : 'Flagged: consider reducing size or standing aside until volatility settles.'}
                      </div>
                    </div>
                    <span
                      className={`w-6 h-6 rounded-lg border shrink-0 flex items-center justify-center ${
                        newsClear
                          ? 'bg-[#0F766E] border-[#0F766E] text-white'
                          : 'bg-white border-[#CBD5E1]'
                      }`}
                    >
                      {newsClear && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                    </span>
                  </button>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-bold text-[#111827]">Step 2: Trend Confluence</h2>
                      <p className="mt-1 text-sm text-[#5B6472]">
                        {isPro
                          ? 'Quantify independent directional clues before sizing risk. Require >= 4/6 aligned signals (67%) for execution.'
                          : 'One candle alone is weak. Look for several simple clues agreeing at the same time before acting.'}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className={`font-mono text-xl font-bold tabular-nums ${confluenceTier.color}`}>
                        {confluences.length}/6
                      </div>
                      <div className={`text-xs font-semibold ${confluenceTier.color}`}>
                        {confluenceTier.label}
                      </div>
                    </div>
                  </div>

                  <div className="h-2 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${confluenceTier.bar}`}
                      style={{ width: `${confluenceScore}%` }}
                    />
                  </div>

                  <div className="divide-y divide-[#F1F5F9] border border-[#E5E7EB] rounded-xl overflow-hidden">
                    {CONFLUENCE_ITEMS.map((item) => {
                      const checked = confluences.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleConfluence(item.id)}
                          className="w-full p-4 flex items-center gap-3.5 text-left hover:bg-[#FAFBFD] transition-colors min-h-[56px]"
                        >
                          <span
                            className={`w-6 h-6 rounded-lg border shrink-0 flex items-center justify-center transition-colors ${
                              checked
                                ? 'bg-[#0F766E] border-[#0F766E] text-white'
                                : 'bg-white border-[#CBD5E1]'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                          </span>
                          <span
                            className={`text-sm ${
                              checked ? 'font-semibold text-[#111827]' : 'text-[#5B6472]'
                            }`}
                          >
                            {isPro ? item.pro : item.beginner}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-lg font-bold text-[#111827]">Step 3: Setup Identification</h2>
                    <p className="mt-1 text-sm text-[#5B6472]">
                      {isPro
                        ? 'Lock exact execution parameters, R-multiple expectancy, and price invalidation before placing an order.'
                        : 'Choose the pattern you spotted and decide where you enter, where you exit if wrong, and where you take profit.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="sb-pattern" className="block text-xs font-semibold text-[#5B6472] mb-1.5">
                        Candlestick setup
                      </label>
                      <select
                        id="sb-pattern"
                        value={patternId}
                        onChange={(e) => setPatternId(e.target.value)}
                        className="w-full min-h-[44px] px-3 rounded-xl border border-[#D1D5DB] bg-white text-sm text-[#111827]"
                      >
                        {CANDLESTICK_PATTERNS.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.bias})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <div className="text-xs font-semibold text-[#5B6472] mb-1.5">Direction</div>
                      <div className="grid grid-cols-2 gap-1 p-1 bg-[#F1F5F9] rounded-xl">
                        {(['Long', 'Short'] as const).map((dir) => (
                          <button
                            key={dir}
                            type="button"
                            onClick={() => setDirection(dir)}
                            className={`min-h-[36px] rounded-lg text-xs font-semibold transition-colors ${
                              direction === dir
                                ? dir === 'Long'
                                  ? 'bg-[#0F766E] text-white'
                                  : 'bg-[#B42318] text-white'
                                : 'text-[#5B6472] hover:text-[#111827]'
                            }`}
                          >
                            {dir === 'Long' ? 'Long (Buy)' : 'Short (Sell)'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label htmlFor="sb-entry" className="block text-xs font-semibold text-[#5B6472] mb-1.5">
                        Entry
                      </label>
                      <input
                        id="sb-entry"
                        type="number"
                        step="any"
                        value={entryPrice}
                        onChange={(e) => setEntryPrice(e.target.value)}
                        className="w-full min-h-[44px] px-3 rounded-xl border border-[#D1D5DB] text-sm font-mono tabular-nums text-[#111827]"
                      />
                    </div>
                    <div>
                      <label htmlFor="sb-stop" className="block text-xs font-semibold text-[#5B6472] mb-1.5">
                        Stop-Loss
                      </label>
                      <input
                        id="sb-stop"
                        type="number"
                        step="any"
                        value={stopPrice}
                        onChange={(e) => setStopPrice(e.target.value)}
                        className="w-full min-h-[44px] px-3 rounded-xl border border-[#D1D5DB] text-sm font-mono tabular-nums text-[#111827]"
                      />
                    </div>
                    <div>
                      <label htmlFor="sb-target" className="block text-xs font-semibold text-[#5B6472] mb-1.5">
                        Target
                      </label>
                      <input
                        id="sb-target"
                        type="number"
                        step="any"
                        value={targetPrice}
                        onChange={(e) => setTargetPrice(e.target.value)}
                        className="w-full min-h-[44px] px-3 rounded-xl border border-[#D1D5DB] text-sm font-mono tabular-nums text-[#111827]"
                      />
                    </div>
                  </div>

                  {metrics?.valid ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] p-4">
                      <div>
                        <div className="text-[11px] text-[#5B6472]">Reward : Risk</div>
                        <div
                          className={`font-mono font-bold text-base tabular-nums ${
                            metrics.rr >= 2 ? 'text-[#0F766E]' : 'text-[#B45309]'
                          }`}
                        >
                          {metrics.rr.toFixed(2)}R
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[#5B6472]">
                          {isPro ? 'Breakeven WR' : 'Min Win Rate'}
                        </div>
                        <div className="font-mono font-semibold text-base text-[#111827] tabular-nums">
                          {metrics.breakevenWinPct.toFixed(1)}%
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[#5B6472]">Stop Distance</div>
                        <div className="font-mono font-semibold text-base text-[#B42318] tabular-nums">
                          -{metrics.stopPct.toFixed(2)}%
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[#5B6472]">Target Gain</div>
                        <div className="font-mono font-semibold text-base text-[#0F766E] tabular-nums">
                          +{metrics.targetPct.toFixed(2)}%
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-[#B42318] bg-[#FEF3F2] border border-[#FECACA] rounded-xl p-3">
                      For a {direction} trade, place Stop-Loss {direction === 'Long' ? 'below' : 'above'} Entry and Target {direction === 'Long' ? 'above' : 'below'} Entry.
                    </p>
                  )}

                  <div>
                    <label htmlFor="sb-inv" className="block text-xs font-semibold text-[#5B6472] mb-1.5">
                      {isPro ? 'Thesis Invalidation Condition' : 'When is this idea clearly wrong?'}
                    </label>
                    <input
                      id="sb-inv"
                      type="text"
                      maxLength={180}
                      value={invalidation}
                      onChange={(e) => setInvalidation(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D1D5DB] text-sm text-[#111827]"
                    />
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-lg font-bold text-[#111827]">Step 4: Post-Trade Journaling</h2>
                    <p className="mt-1 text-sm text-[#5B6472]">
                      {isPro
                        ? 'Audit execution discipline independently from PnL outcome to build repeatable statistical edge.'
                        : 'Judge your trade by whether you followed your plan—not just whether it made money. That builds lifelong skill.'}
                    </p>
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-[#5B6472] mb-2">Outcome</div>
                    <div className="flex flex-wrap gap-2">
                      {OUTCOME_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setOutcome(opt)}
                          className={`px-3 min-h-[38px] rounded-xl border text-xs font-semibold transition-colors ${
                            outcome === opt
                              ? opt === 'Broke Rules'
                                ? 'bg-[#B42318] border-[#B42318] text-white'
                                : 'bg-[#0F766E] border-[#0F766E] text-white'
                              : 'bg-white border-[#E5E7EB] text-[#374151] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs font-semibold text-[#5B6472] mb-2">
                        Rule adherence ({adherence}/5)
                      </div>
                      <div className="grid grid-cols-5 gap-1.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setAdherence(n)}
                            className={`min-h-[40px] rounded-xl border font-mono text-sm font-semibold transition-colors ${
                              adherence === n
                                ? 'bg-[#111827] border-[#111827] text-white'
                                : 'bg-white border-[#E5E7EB] text-[#374151] hover:bg-[#F8FAFC]'
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs font-semibold text-[#5B6472] mb-2">Emotional state</div>
                      <select
                        value={emotion}
                        onChange={(e) => setEmotion(e.target.value as StrategyEmotion)}
                        className="w-full min-h-[40px] px-3 rounded-xl border border-[#D1D5DB] bg-white text-sm text-[#111827]"
                      >
                        {EMOTION_OPTIONS.map((em) => (
                          <option key={em} value={em}>
                            {em}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="sb-reflect" className="block text-xs font-semibold text-[#5B6472] mb-1.5">
                      {isPro ? 'Execution vs. Price Action Review' : 'What actually happened on the chart?'}
                    </label>
                    <textarea
                      id="sb-reflect"
                      rows={3}
                      maxLength={800}
                      value={reflection}
                      onChange={(e) => setReflection(e.target.value)}
                      placeholder="Did price respect the level? Did you wait for candle close?"
                      className="w-full rounded-xl border border-[#D1D5DB] bg-[#FAFBFD] p-3 text-sm text-[#111827] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label htmlFor="sb-lesson" className="block text-xs font-semibold text-[#5B6472] mb-1.5">
                      One takeaway to keep permanently
                    </label>
                    <input
                      id="sb-lesson"
                      type="text"
                      maxLength={220}
                      value={lesson}
                      onChange={(e) => setLesson(e.target.value)}
                      placeholder="e.g. Never enter before the HTF support candle actually closes."
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D1D5DB] text-sm text-[#111827]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleSavePlan}
                      className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold transition-colors"
                    >
                      <Save className="w-4 h-4" />
                      {savedNotice ? 'Saved to Journal' : editingId ? 'Update Journal Entry' : 'Save to Private Journal'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCopyPlanSummary()}
                      className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-xl border border-[#E5E7EB] hover:bg-[#F8FAFC] text-sm font-medium text-[#111827] transition-colors"
                    >
                      {copiedPlan ? <CheckCheck className="w-4 h-4 text-[#0F766E]" /> : <Copy className="w-4 h-4" />}
                      {copiedPlan ? 'Copied' : 'Copy Plan'}
                    </button>
                    <button
                      type="button"
                      onClick={resetBuilder}
                      className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-xl text-xs font-semibold text-[#5B6472] hover:text-[#111827] transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      New Plan
                    </button>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-[#F1F5F9] flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={step === 1}
                  onClick={() => setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4)}
                  className="inline-flex items-center gap-1.5 px-4 min-h-[42px] rounded-xl border border-[#E5E7EB] hover:bg-[#F8FAFC] disabled:opacity-40 text-sm font-medium text-[#111827] transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Back
                </button>
                <span className="text-xs font-mono tabular-nums text-[#5B6472]">
                  Step {step} of 4
                </span>
                <button
                  type="button"
                  disabled={step === 4}
                  onClick={() => setStep((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4)}
                  className="inline-flex items-center gap-1.5 px-4 min-h-[42px] rounded-xl bg-[#111827] hover:bg-[#1F2937] disabled:opacity-40 text-sm font-medium text-white transition-colors"
                >
                  Next Step
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white border border-[#E5E7EB] rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#5B6472]">Live Plan Snapshot</span>
                <span className={`text-xs font-semibold ${confluenceTier.color}`}>
                  {confluenceScore}% aligned
                </span>
              </div>

              {selectedPattern.svgKind && (
                <div
                  key={`${selectedPattern.id}-${stepPreviewStates.join('')}`}
                  className="overflow-hidden rounded-xl border border-[#E5E7EB] aspect-[420/248] bg-[#F8FAFC] chart-refresh"
                >
                  <CandlestickPatternSvg
                    kind={selectedPattern.svgKind}
                    interactive
                    stepStates={stepPreviewStates}
                  />
                </div>
              )}

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2 py-1.5 border-b border-[#F1F5F9]">
                  <span className="text-[#5B6472]">Market</span>
                  <span className="font-mono font-semibold text-[#111827]">
                    {symbol.split(':')[1] || symbol} · {htfLabel}/{ltfLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 py-1.5 border-b border-[#F1F5F9]">
                  <span className="text-[#5B6472]">Context</span>
                  <span className="font-medium text-[#111827] text-right">
                    {regime} · {zone}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 py-1.5 border-b border-[#F1F5F9]">
                  <span className="text-[#5B6472]">Setup</span>
                  <span
                    className={`font-semibold ${
                      direction === 'Long' ? 'text-[#0F766E]' : 'text-[#B42318]'
                    }`}
                  >
                    {direction} · {selectedPattern.name}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 py-1.5">
                  <span className="text-[#5B6472]">Planned R:R</span>
                  <span className="font-mono font-bold text-[#111827] tabular-nums">
                    {metrics?.valid ? `${metrics.rr.toFixed(2)}R` : 'Check prices'}
                  </span>
                </div>
              </div>

              <a
                href={chartUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 min-h-[42px] rounded-xl bg-[#111827] hover:bg-[#1F2937] text-xs font-semibold text-white transition-colors"
              >
                Open {symbol.split(':')[1] || symbol} on TradingView
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </aside>
          </section>

          {/* Saved Analytical Journal */}
          <section className="bg-white border border-[#E5E7EB] rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#111827]">Saved Analytical Journal</h2>
                <p className="text-xs text-[#5B6472]">
                  Stored privately on this device. Review past decisions to strengthen pattern recognition and discipline.
                </p>
              </div>
              {journalStats && (
                <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums">
                  <div>
                    <span className="text-[#5B6472] mr-1">Logs</span>
                    <span className="font-semibold text-[#111827]">{journalStats.total}</span>
                  </div>
                  <div>
                    <span className="text-[#5B6472] mr-1">Avg R</span>
                    <span className="font-semibold text-[#0F766E]">{journalStats.avgRR.toFixed(2)}R</span>
                  </div>
                  <div>
                    <span className="text-[#5B6472] mr-1">Discipline</span>
                    <span className="font-semibold text-[#111827]">
                      {journalStats.avgAdherence.toFixed(1)}/5
                      {journalStats.adherenceRate !== null ? ` (${journalStats.adherenceRate}%)` : ''}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {journal.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#CBD5E1] p-6 text-center text-sm text-[#5B6472]">
                No analysis plans saved yet. Complete Step 4 above to log your first structured trade review.
              </div>
            ) : (
              <div className="divide-y divide-[#F1F5F9] border border-[#E5E7EB] rounded-xl overflow-hidden">
                {journal.map((entry) => {
                  const pat = CANDLESTICK_PATTERNS.find((p) => p.id === entry.patternId);
                  const open = expandedJournalId === entry.id;
                  return (
                    <div key={entry.id} className="bg-white">
                      <button
                        type="button"
                        onClick={() => setExpandedJournalId(open ? null : entry.id)}
                        className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#FAFBFD] transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5B6472]">
                            <span className="font-mono font-semibold text-[#111827]">
                              {entry.symbol.split(':')[1] || entry.symbol}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={`font-semibold ${
                                entry.direction === 'Long' ? 'text-[#0F766E]' : 'text-[#B42318]'
                              }`}
                            >
                              {entry.direction}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{pat?.name || entry.patternId}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">{entry.confluences.length}/6 clues</span>
                          </div>
                          <div className="mt-1 text-sm font-semibold text-[#111827] truncate">
                            {entry.outcome} · {entry.adherence}/5 rules · {entry.emotion}
                          </div>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${
                            open ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {open && (
                        <div className="px-4 pb-4 pt-2 border-t border-[#F1F5F9] space-y-3 text-xs sm:text-sm">
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono tabular-nums">
                            <div>
                              <span className="text-[#5B6472] block">Entry</span>
                              <span className="font-semibold text-[#111827]">{entry.entry}</span>
                            </div>
                            <div>
                              <span className="text-[#5B6472] block">Stop</span>
                              <span className="font-semibold text-[#B42318]">{entry.stop}</span>
                            </div>
                            <div>
                              <span className="text-[#5B6472] block">Target</span>
                              <span className="font-semibold text-[#0F766E]">{entry.target}</span>
                            </div>
                            <div>
                              <span className="text-[#5B6472] block">Context</span>
                              <span className="font-sans text-[#111827]">{entry.zone}</span>
                            </div>
                          </div>
                          {entry.reflection && (
                            <p className="text-[#374151] leading-relaxed">{entry.reflection}</p>
                          )}
                          {entry.lesson && (
                            <p className="text-[#0F766E] font-medium bg-[#ECFDF5] rounded-lg px-3 py-2">
                              Lesson: {entry.lesson}
                            </p>
                          )}
                          <div className="flex items-center gap-3 pt-1">
                            <button
                              type="button"
                              onClick={() => loadEntryIntoBuilder(entry)}
                              className="text-xs font-semibold text-[#0F766E] hover:underline"
                            >
                              Edit in Builder
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteEntry(entry.id)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#B42318] hover:underline"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
