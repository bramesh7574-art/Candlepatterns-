import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Save,
  BookOpen,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Calculator,
  Target,
} from 'lucide-react';
import { ROADMAP_STAGES, RoadmapStage } from '../data/tradingData';
import { RoadmapSvgPreview, CandlestickPatternSvg } from './CandlestickSvg';
import { MAX_NOTES_LEN, ExperienceMode } from '../lib/clientSession';

interface RoadmapViewProps {
  mode: ExperienceMode;
  completedSteps: string[];
  notes: string;
  onToggleStep: (stepId: string) => Promise<void>;
  onSaveNotes: (notes: string) => Promise<void>;
  onOpenPatterns: () => void;
  onOpenStrategy: () => void;
}

function StageBiasIndicator({ bias }: { bias: NonNullable<RoadmapStage['bias']> }) {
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
  return (
    <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#475569]">
      <Minus className="w-3.5 h-3.5 shrink-0" />
      Indecision
    </span>
  );
}

const SIP_PRESETS = [
  { label: 'Conservative', rate: '6.5' },
  { label: 'Balanced', rate: '8.5' },
  { label: 'Index Equity', rate: '10' },
  { label: 'Growth', rate: '12' },
] as const;

function InlineSipCalculator() {
  const [frequency, setFrequency] = useState<'monthly' | 'yearly'>('monthly');
  const [amount, setAmount] = useState('500');
  const [rate, setRate] = useState('10');
  const [years, setYears] = useState('10');
  const [inflation, setInflation] = useState('3');

  function handleFrequencyChange(next: 'monthly' | 'yearly') {
    if (next === frequency) return;
    const current = parseFloat(amount);
    if (Number.isFinite(current) && current > 0) {
      const converted = next === 'yearly' ? current * 12 : current / 12;
      setAmount(String(Math.round(converted)));
    }
    setFrequency(next);
  }

  const result = useMemo(() => {
    const p = parseFloat(amount);
    const annualPct = parseFloat(rate);
    const yrs = parseFloat(years);
    const infPct = parseFloat(inflation);

    if (
      !Number.isFinite(p) || p <= 0 ||
      !Number.isFinite(annualPct) || annualPct < 0 || annualPct > 30 ||
      !Number.isFinite(yrs) || yrs <= 0 || yrs > 50
    ) {
      return null;
    }

    const rAnnual = annualPct / 100;
    const wholeYears = Math.max(yrs, 0.5);
    let invested = 0;
    let futureValue = 0;

    if (frequency === 'monthly') {
      // Effective monthly rate so annual CAGR matches stated expected return exactly
      const n = Math.round(wholeYears * 12);
      invested = p * n;
      if (rAnnual === 0) {
        futureValue = invested;
      } else {
        const iMonthly = Math.pow(1 + rAnnual, 1 / 12) - 1;
        // Annuity-due formula (invested at start of each month, standard across platforms)
        futureValue = p * ((Math.pow(1 + iMonthly, n) - 1) / iMonthly) * (1 + iMonthly);
      }
    } else {
      const n = Math.round(wholeYears);
      invested = p * n;
      if (rAnnual === 0) {
        futureValue = invested;
      } else {
        // Annuity-due formula (invested at start of each year)
        futureValue = p * ((Math.pow(1 + rAnnual, n) - 1) / rAnnual) * (1 + rAnnual);
      }
    }

    const gain = Math.max(futureValue - invested, 0);
    const safeInf = Number.isFinite(infPct) && infPct >= 0 && infPct <= 15 ? infPct / 100 : 0;
    const realValue = futureValue / Math.pow(1 + safeInf, wholeYears);
    const effectiveRate = rAnnual * 100;

    return {
      invested,
      gain,
      futureValue,
      realValue,
      effectiveRate,
      infPct: safeInf * 100,
    };
  }, [frequency, amount, rate, years, inflation]);

  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#0F766E]">
          <Calculator className="w-4 h-4 shrink-0" />
          <span>SIP Growth Estimator</span>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 bg-[#E2E8F0]/80 rounded-xl"
          role="tablist"
          aria-label="Investment frequency"
        >
          {(['monthly', 'yearly'] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              role="tab"
              aria-selected={frequency === opt}
              onClick={() => handleFrequencyChange(opt)}
              className={`px-3 min-h-[34px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 capitalize ${
                frequency === opt
                  ? 'bg-white text-[#111827] shadow-sm'
                  : 'text-[#5B6472] hover:text-[#111827]'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Realistic market return presets */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] text-[#5B6472] mr-1">Market presets:</span>
        {SIP_PRESETS.map((preset) => {
          const active = rate === preset.rate;
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => setRate(preset.rate)}
              className={`px-2.5 min-h-[32px] rounded-lg text-[11px] font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#0F766E] border-[#0F766E] text-white'
                  : 'bg-white border-[#D1D5DB] text-[#374151] hover:bg-[#F1F5F9]'
              }`}
            >
              {preset.label} ({preset.rate}%)
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label htmlFor="sip-amount" className="block text-xs font-medium text-[#5B6472] mb-1">
            {frequency === 'monthly' ? 'Monthly amount' : 'Yearly amount'}
          </label>
          <input
            id="sip-amount"
            type="number"
            min="1"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full min-h-[42px] px-3 rounded-xl border border-[#D1D5DB] bg-white text-sm font-mono tabular-nums text-[#111827]"
          />
        </div>
        <div>
          <label htmlFor="sip-rate" className="block text-xs font-medium text-[#5B6472] mb-1">
            Annual return (%)
          </label>
          <input
            id="sip-rate"
            type="number"
            min="0"
            max="30"
            step="0.5"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="w-full min-h-[42px] px-3 rounded-xl border border-[#D1D5DB] bg-white text-sm font-mono tabular-nums text-[#111827]"
          />
        </div>
        <div>
          <label htmlFor="sip-years" className="block text-xs font-medium text-[#5B6472] mb-1">
            Years
          </label>
          <input
            id="sip-years"
            type="number"
            min="1"
            max="50"
            step="1"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className="w-full min-h-[42px] px-3 rounded-xl border border-[#D1D5DB] bg-white text-sm font-mono tabular-nums text-[#111827]"
          />
        </div>
        <div>
          <label htmlFor="sip-inflation" className="block text-xs font-medium text-[#5B6472] mb-1">
            Inflation (%)
          </label>
          <input
            id="sip-inflation"
            type="number"
            min="0"
            max="15"
            step="0.5"
            value={inflation}
            onChange={(e) => setInflation(e.target.value)}
            className="w-full min-h-[42px] px-3 rounded-xl border border-[#D1D5DB] bg-white text-sm font-mono tabular-nums text-[#111827]"
          />
        </div>
      </div>

      {result ? (
        <div className="space-y-3 pt-3 border-t border-[#E5E7EB]">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <div className="text-[11px] text-[#5B6472]">Total invested</div>
              <div className="font-mono font-semibold text-sm sm:text-base text-[#111827] tabular-nums">
                {Math.round(result.invested).toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#5B6472]">Est. returns</div>
              <div className="font-mono font-semibold text-sm sm:text-base text-[#0F766E] tabular-nums">
                +{Math.round(result.gain).toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#5B6472]">Est. value</div>
              <div className="font-mono font-semibold text-sm sm:text-base text-[#111827] tabular-nums">
                {Math.round(result.futureValue).toLocaleString()}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5B6472] pt-2 border-t border-[#E5E7EB]/70">
            <span>
              In today&apos;s money ({result.infPct.toFixed(1)}% inflation):{' '}
              <span className="font-mono font-semibold text-[#111827] tabular-nums">
                {Math.round(result.realValue).toLocaleString()}
              </span>
            </span>
            <span className="font-mono tabular-nums">
              {result.effectiveRate.toFixed(1)}% effective p.a.
            </span>
          </div>

          <p className="text-[11px] text-[#64748B] leading-relaxed">
            Uses effective annual compounding ({frequency === 'monthly' ? 'start of each month' : 'start of each year'}). Historical index returns are estimates only and exclude taxes and fund fees.
          </p>
        </div>
      ) : (
        <p className="text-xs text-[#5B6472] pt-2 border-t border-[#E5E7EB]">
          Enter a positive amount, return rate between 0% and 30%, and duration between 1 and 50 years.
        </p>
      )}
    </div>
  );
}

export function RoadmapView({
  mode,
  completedSteps,
  notes,
  onToggleStep,
  onSaveNotes,
  onOpenPatterns,
  onOpenStrategy,
}: RoadmapViewProps) {
  const isPro = mode === 'pro';
  const [filter, setFilter] = useState<'all' | 'remaining' | 'completed'>('all');
  const [biasFilter, setBiasFilter] = useState<'All' | 'Bullish' | 'Bearish' | 'Indecision'>('All');
  const [headerOpen, setHeaderOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const notesTouchStartRef = useRef<{ x: number; y: number } | null>(null);
  const notesSwipeHandledRef = useRef(false);
  // Remember preferred stage per bias filter so switching tabs opens a matching card cleanly
  const lastStageByBiasRef = useRef<Record<'All' | 'Bullish' | 'Bearish' | 'Indecision', string>>({
    All: 'pat-bullish-harami',
    Bullish: 'pat-bullish-harami',
    Bearish: 'pat-bearish-harami',
    Indecision: 'pat-doji-indecision',
  });
  // Multiple lesson text sections can remain open simultaneously when tapped
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  // Independent Step 1 / Step 2 / Step 3 toggle filters per lesson card (all off by default)
  const [selectedStepsByStage, setSelectedStepsByStage] = useState<
    Record<string, [boolean, boolean, boolean]>
  >({});
  const stageHeaderTouchStartRef = useRef<{ stageId: string; x: number; y: number } | null>(null);
  const stageHeaderSwipeHandledRef = useRef(false);
  const [draftNotes, setDraftNotes] = useState(notes);
  const [savingNotes, setSavingNotes] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDraftNotes(notes);
  }, [notes]);

  const totalSteps = ROADMAP_STAGES.reduce((acc, s) => acc + s.steps.length, 0);
  const completedCount = ROADMAP_STAGES.reduce(
    (acc, s) => acc + s.steps.filter((st) => completedSteps.includes(st.id)).length,
    0,
  );
  const percent = totalSteps > 0 ? Math.round((completedCount / totalSteps) * 100) : 0;

  const patternStagesCount = ROADMAP_STAGES.filter((s) => s.group === 'patterns').length;

  const filteredStages = ROADMAP_STAGES.filter((stage) => {
    if (biasFilter !== 'All') {
      if (stage.group !== 'patterns' || stage.bias !== biasFilter) return false;
    }
    const stageDone = stage.steps.every((st) => completedSteps.includes(st.id));
    if (filter === 'completed') return stageDone;
    if (filter === 'remaining') return !stageDone;
    return true;
  });

  const getMatchingStagesForBias = (bias: 'All' | 'Bullish' | 'Bearish' | 'Indecision') =>
    ROADMAP_STAGES.filter((stage) => {
      if (bias !== 'All') {
        if (stage.group !== 'patterns' || stage.bias !== bias) return false;
      }
      const stageDone = stage.steps.every((st) => completedSteps.includes(st.id));
      if (filter === 'completed') return stageDone;
      if (filter === 'remaining') return !stageDone;
      return true;
    });

  function handleBiasChange(nextBias: 'All' | 'Bullish' | 'Bearish' | 'Indecision') {
    setBiasFilter(nextBias);
    const matches = getMatchingStagesForBias(nextBias);
    const fallbackPool =
      nextBias === 'All'
        ? ROADMAP_STAGES
        : ROADMAP_STAGES.filter((s) => s.group === 'patterns' && s.bias === nextBias);
    const pool = matches.length > 0 ? matches : fallbackPool;
    const preferredId = lastStageByBiasRef.current[nextBias];
    const nextStage = pool.find((s) => s.id === preferredId) || pool[0];
    if (nextStage) {
      lastStageByBiasRef.current[nextBias] = nextStage.id;
    }
  }

  function handleToggleStepFilter(stage: RoadmapStage, stepIdx: 0 | 1 | 2) {
    lastStageByBiasRef.current[biasFilter] = stage.id;
    lastStageByBiasRef.current.All = stage.id;
    setSelectedStepsByStage((prev) => {
      const current = prev[stage.id] ?? [false, false, false];
      const next: [boolean, boolean, boolean] = [current[0], current[1], current[2]];
      next[stepIdx] = !next[stepIdx];
      return { ...prev, [stage.id]: next };
    });
  }

  function handleStageHeaderTouchStart(stageId: string, e: React.TouchEvent) {
    const t = e.touches[0];
    if (!t) return;
    stageHeaderTouchStartRef.current = { stageId, x: t.clientX, y: t.clientY };
  }

  function handleStageHeaderTouchEnd(stage: RoadmapStage, e: React.TouchEvent) {
    const start = stageHeaderTouchStartRef.current;
    stageHeaderTouchStartRef.current = null;
    if (!start || start.stageId !== stage.id) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    if (absY >= 32 && absY > absX * 1.15) {
      stageHeaderSwipeHandledRef.current = true;
      window.setTimeout(() => {
        stageHeaderSwipeHandledRef.current = false;
      }, 300);
      setExpandedIds((prev) => {
        const isCurrentlyOpen = prev.includes(stage.id);
        if (dy > 0 && !isCurrentlyOpen) return [...prev, stage.id];
        if (dy < 0 && isCurrentlyOpen) return prev.filter((id) => id !== stage.id);
        return prev;
      });
    }
  }

  function toggleStage(stageId: string) {
    const stage = ROADMAP_STAGES.find((s) => s.id === stageId);
    setExpandedIds((prev) => {
      const opening = !prev.includes(stageId);
      if (opening && stage) {
        lastStageByBiasRef.current[biasFilter] = stage.id;
        lastStageByBiasRef.current.All = stage.id;
      }
      return opening ? [...prev, stageId] : prev.filter((id) => id !== stageId);
    });
  }

  function handleExpandAll() {
    setExpandedIds(filteredStages.map((s) => s.id));
  }

  function handleCollapseAll() {
    setExpandedIds([]);
  }

  async function handleSaveNotes() {
    setSavingNotes(true);
    setSavedNotice(false);
    try {
      await onSaveNotes(draftNotes.slice(0, MAX_NOTES_LEN));
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2500);
    } finally {
      setSavingNotes(false);
    }
  }

  const renderStageCard = (stage: RoadmapStage, displayIndex?: string) => {
    const doneInStage = stage.steps.filter((st) => completedSteps.includes(st.id)).length;
    const isStageComplete = doneInStage === stage.steps.length;
    const isOpen = expandedIds.includes(stage.id);

    // Top Step 1 / Step 2 / Step 3 tab labels (strictly drive the top chart preview)
    const chartPhaseTabs: Array<{ label: string; isOutcome?: boolean }> =
      stage.group === 'sip'
        ? [
            { label: 'Step 1: Goal' },
            { label: 'Step 2: Fund' },
            { label: 'Step 3: Review', isOutcome: true },
          ]
        : [
            { label: 'Step 1: Setup' },
            { label: 'Step 2: Levels' },
            { label: 'Step 3: Plan', isOutcome: true },
          ];

    const selectedSteps: [boolean, boolean, boolean] =
      selectedStepsByStage[stage.id] ?? [false, false, false];
    const hasAnyStepSelected = selectedSteps[0] || selectedSteps[1] || selectedSteps[2];
    const stepFilterKey = hasAnyStepSelected
      ? selectedSteps.map((v) => (v ? '1' : '0')).join('')
      : 'initial';

    // Show initial chart when none are active; otherwise reflect exact active combination of Steps 1, 2, 3
    const chartStepStates: boolean[] | undefined = !hasAnyStepSelected
      ? undefined
      : stage.group === 'sip'
        ? [
            selectedSteps[0],
            selectedSteps[0],
            selectedSteps[1],
            selectedSteps[1],
            selectedSteps[2],
          ]
        : [selectedSteps[0], selectedSteps[1], selectedSteps[2]];

    return (
      <article
        key={stage.id}
        id={stage.id}
        className="bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden transition-colors"
      >
        {/* 1. Live setup diagram preview — shows initial state until any Step 1/2/3 filter is toggled */}
        <div className="relative bg-[#F8FAFC] border-b border-[#E5E7EB]">
          <div
            key={`${stage.id}-steps-${stepFilterKey}`}
            className="w-full aspect-[420/248] overflow-hidden bg-[#F8FAFC] chart-refresh"
          >
            {stage.svgPattern ? (
              <CandlestickPatternSvg
                kind={stage.svgPattern}
                interactive
                stepStates={chartStepStates}
              />
            ) : stage.svgPreview ? (
              <RoadmapSvgPreview kind={stage.svgPreview} stepStates={chartStepStates} />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-4 text-center bg-[#F8FAFC]">
                <span className="text-xs font-medium text-[#5B6472]">
                  {stage.title}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* 2. Lesson header with chevron ('v' arrow) — click or swipe vertically to open/close */}
        <button
          type="button"
          onClick={() => {
            if (stageHeaderSwipeHandledRef.current) {
              stageHeaderSwipeHandledRef.current = false;
              return;
            }
            toggleStage(stage.id);
          }}
          onTouchStart={(e) => handleStageHeaderTouchStart(stage.id, e)}
          onTouchEnd={(e) => handleStageHeaderTouchEnd(stage, e)}
          aria-expanded={isOpen}
          className="w-full px-4 sm:px-5 py-3.5 min-h-[60px] flex items-center gap-3 text-left bg-white hover:bg-[#FAFBFD] transition-colors"
        >
          <div
            className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center font-mono text-[11px] font-semibold tabular-nums ${
              isStageComplete
                ? 'bg-[#0F766E] text-white'
                : stage.group === 'sip'
                  ? 'bg-[#111827] text-white'
                  : 'bg-[#F1F5F9] text-[#111827]'
            }`}
          >
            {isStageComplete ? (
              <Check className="w-4 h-4" />
            ) : (
              displayIndex || String(stage.order).padStart(2, '0')
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#5B6472]">
              {stage.bias && (
                <>
                  <StageBiasIndicator bias={stage.bias} />
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span>{stage.duration}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {stage.steps.length} ideas
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-semibold text-[#111827] leading-snug truncate">
              {stage.title}
            </h2>
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B6472] shrink-0">
            <span className="hidden sm:inline">{isOpen ? 'Hide' : 'Lesson'}</span>
            <ChevronDown
              className={`w-5 h-5 text-[#64748B] transition-transform duration-200 ${
                isOpen ? 'rotate-180' : ''
              }`}
            />
          </span>
        </button>

        {/* 3. Independent toggleable Step 1, Step 2, Step 3 filters — select/deselect any combination */}
        <div
          className="px-4 sm:px-5 pb-3.5 pt-1 bg-white"
          role="group"
          aria-label={`${stage.title} chart phase filters`}
          onTouchStart={(e) => handleStageHeaderTouchStart(stage.id, e)}
          onTouchEnd={(e) => handleStageHeaderTouchEnd(stage, e)}
        >
          <div className="grid grid-cols-3 gap-1.5">
            {chartPhaseTabs.map((tab, idx) => {
              const stepIdx = idx as 0 | 1 | 2;
              const isActive = selectedSteps[stepIdx];
              return (
                <button
                  key={tab.label}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    if (stageHeaderSwipeHandledRef.current) {
                      stageHeaderSwipeHandledRef.current = false;
                      return;
                    }
                    handleToggleStepFilter(stage, stepIdx);
                  }}
                  className={`min-h-[40px] px-2 rounded-lg border text-[11px] sm:text-xs font-semibold transition-colors flex items-center justify-center ${
                    isActive
                      ? tab.isOutcome
                        ? 'bg-[#0F766E] border-[#0F766E] text-white'
                        : 'bg-[#111827] border-[#111827] text-white'
                      : 'bg-[#F8FAFC] border-[#E5E7EB] text-[#475569] hover:bg-[#F1F5F9] hover:text-[#111827]'
                  }`}
                >
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Expanded section — strictly scrollable read-only text cards for definitions & key ideas (no checkmarks) */}
        <div
          className={`grid transition-[grid-template-rows] duration-200 ease-out ${
            isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
          }`}
          aria-hidden={!isOpen}
        >
          <div className="overflow-hidden">
            <div className="px-4 sm:px-5 py-4 space-y-4 border-t border-[#E5E7EB] bg-white">
              {/* Scrollable definition cards */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] text-[#5B6472] px-0.5">
                  <span className="font-semibold text-[#111827]">
                    Definitions &amp; Key Ideas
                  </span>
                  <span className="tabular-nums">
                    Scroll → ({stage.steps.length})
                  </span>
                </div>
                <div
                  className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 -mx-1 px-1"
                  aria-label={`${stage.title} definitions`}
                >
                  {stage.steps.map((step, idx) => (
                    <div
                      key={step.id}
                      className="min-w-[240px] max-w-[300px] sm:min-w-[260px] shrink-0 snap-start rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 flex flex-col gap-2"
                    >
                      <span className="w-fit text-[10px] font-mono font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#E2E8F0] text-[#334155]">
                        Idea {idx + 1}
                      </span>
                      <h3 className="text-sm font-semibold text-[#111827] leading-snug">
                        {step.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                        {step.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-sm text-[#5B6472] leading-relaxed pt-1 border-t border-[#F1F5F9]">
                {stage.summary}
              </p>

              {isPro ? (
                <div className="rounded-xl bg-[#0F172A] text-white p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#5EEAD4]">
                    <span>PRO EXECUTION PROTOCOL</span>
                    <span>{stage.tvSymbol}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                    {stage.keyLesson}
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10 text-[11px]">
                    <div>
                      <span className="text-white/50 block">Primary Focus</span>
                      <span className="font-mono text-white">
                        {stage.steps[0]?.title}
                      </span>
                    </div>
                    <div>
                      <span className="text-white/50 block">Confirmation Gate</span>
                      <span className="font-mono text-white">Wait for bar close</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-[#F8FAFC] p-4 space-y-2">
                  <div className="text-xs font-semibold text-[#0F766E]">
                    Key Takeaways
                  </div>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-[#111827] leading-relaxed">
                    <li className="flex items-start gap-2">
                      <span className="text-[#0F766E] font-bold shrink-0">•</span>
                      <span>{stage.keyLesson}</span>
                    </li>
                    {stage.steps[0] && (
                      <li className="flex items-start gap-2">
                        <span className="text-[#0F766E] font-bold shrink-0">•</span>
                        <span>{stage.steps[0].detail}</span>
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </article>
    );
  };

  const foundationList = filteredStages.filter((s) => s.group === 'foundations');
  const patternList = filteredStages.filter((s) => s.group === 'patterns');
  const sipList = filteredStages.filter((s) => s.group === 'sip');

  return (
    <div className="space-y-4 lg:space-y-5">
      {/* Collapsible single-line header */}
      <section className="bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setHeaderOpen((open) => !open)}
          aria-expanded={headerOpen}
          className="w-full px-5 sm:px-6 min-h-[56px] py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[#FAFBFD] transition-colors"
        >
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#111827] truncate">
            Beginner Trading &amp; Candlestick Roadmap
          </h1>
          <ChevronDown
            className={`w-5 h-5 text-[#64748B] shrink-0 transition-transform duration-200 ${
              headerOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {headerOpen && (
          <div className="border-t border-[#E5E7EB] px-5 sm:px-6 py-5 space-y-4 bg-white">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <p className="text-sm text-[#5B6472] leading-relaxed max-w-2xl">
                6 foundational stages, {patternStagesCount} distinct candlestick patterns, and a step-by-step SIP starter guide. Open as many sections simultaneously as you like.
              </p>
              <div className="shrink-0 sm:text-right">
                <div className="font-mono text-xl sm:text-2xl font-semibold text-[#111827] tabular-nums">
                  {completedCount}/{totalSteps}
                </div>
                <div className="text-xs text-[#5B6472] tabular-nums">
                  {percent}% completed
                </div>
              </div>
            </div>

            <div
              className="h-2 w-full rounded-full bg-[#F1F5F9] overflow-hidden"
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full bg-[#0F766E] rounded-full transition-transform duration-300 origin-left"
                style={{ transform: `scaleX(${Math.max(percent, 0) / 100})` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-xl">
                  {(
                    [
                      { id: 'all', label: 'All Sections' },
                      { id: 'remaining', label: 'Remaining' },
                      { id: 'completed', label: 'Done' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFilter(tab.id)}
                      className={`px-3 min-h-[36px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        filter === tab.id
                          ? 'bg-white text-[#111827] shadow-sm'
                          : 'text-[#5B6472] hover:text-[#111827]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleExpandAll}
                  className="px-3 min-h-[36px] rounded-xl border border-[#E5E7EB] hover:bg-[#F8FAFC] text-xs font-semibold text-[#111827] transition-colors whitespace-nowrap shrink-0"
                >
                  Expand all
                </button>
                <button
                  type="button"
                  onClick={handleCollapseAll}
                  className="px-3 min-h-[36px] rounded-xl border border-[#E5E7EB] hover:bg-[#F8FAFC] text-xs font-semibold text-[#5B6472] hover:text-[#111827] transition-colors whitespace-nowrap shrink-0"
                >
                  Collapse all
                </button>
              </div>

              <button
                type="button"
                onClick={onOpenPatterns}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] hover:text-[#115E59] min-h-[40px] whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-4 h-4" />
                Candlestick Grid View
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Interactive category filter tabs */}
      <div
        className="flex items-center gap-1 p-1 bg-white border border-[#E5E7EB] rounded-xl w-fit max-w-full overflow-x-auto"
        role="tablist"
        aria-label="Filter patterns by category"
      >
        {(
          [
            { id: 'All', label: 'All' },
            { id: 'Bullish', label: 'Bullish' },
            { id: 'Bearish', label: 'Bearish' },
            { id: 'Indecision', label: 'Indecision' },
          ] as const
        ).map((tab) => {
          const active = biasFilter === tab.id;
          const activeClass =
            tab.id === 'Bullish'
              ? 'bg-[#0F766E] text-white shadow-sm'
              : tab.id === 'Bearish'
                ? 'bg-[#B42318] text-white shadow-sm'
                : 'bg-[#111827] text-white shadow-sm';

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleBiasChange(tab.id)}
              className={`inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active ? activeClass : 'text-[#5B6472] hover:text-[#111827] hover:bg-[#F8FAFC]'
              }`}
            >
              {tab.id === 'Bullish' && <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />}
              {tab.id === 'Bearish' && <ArrowDownRight className="w-3.5 h-3.5 shrink-0" />}
              {tab.id === 'Indecision' && <Minus className="w-3.5 h-3.5 shrink-0" />}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Dedicated Analysis Workbench header moved directly below main roadmap filters */}
      <button
        type="button"
        onClick={onOpenStrategy}
        className="w-full bg-[#111827] hover:bg-[#1E293B] text-white rounded-2xl px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left transition-colors group"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <span className="w-10 h-10 rounded-xl bg-[#0F766E] flex items-center justify-center shrink-0">
            <Target className="w-5 h-5 text-white" />
          </span>
          <div className="min-w-0">
            <div className="text-base sm:text-lg font-bold tracking-tight text-white truncate">
              Analysis Workbench: Beginner &amp; Pro
            </div>
            <p className="text-xs text-white/75 truncate">
              Tap to explore all 28 pattern setups with Step 1 / Step 2 / Step 3 breakdowns
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-xl bg-white/10 group-hover:bg-white/20 text-xs font-semibold text-[#5EEAD4] whitespace-nowrap shrink-0 transition-colors">
          <span>28 Setups</span>
          <ChevronRight className="w-4 h-4" />
        </span>
      </button>

      {/* Main split: Multi-open roadmap stages + Sticky study journal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {filteredStages.length === 0 ? (
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-8 text-center">
              <p className="text-sm font-medium text-[#111827]">
                {filter === 'completed'
                  ? 'No completed sections yet.'
                  : 'All sections are completed.'}
              </p>
              <p className="mt-1 text-xs text-[#5B6472]">
                Switch filter to view the full roadmap.
              </p>
            </div>
          ) : (
            <>
              {foundationList.length > 0 && (
                <section className="space-y-4">
                  <div className="px-1">
                    <h2 className="text-base font-bold text-[#111827]">
                      Part 1. Trading Foundations
                    </h2>
                    <p className="text-xs text-[#5B6472]">
                      Start with orders, candlestick anatomy, structure, and risk sizing.
                    </p>
                  </div>
                  {foundationList.map((stage) => renderStageCard(stage))}
                </section>
              )}

              {patternList.length > 0 && (
                <section className="space-y-4 pt-2">
                  <div className="px-1">
                    <h2 className="text-base font-bold text-[#111827]">
                      {biasFilter === 'All'
                        ? `Part 2. Candlestick Pattern Roadmap (${patternStagesCount} Patterns)`
                        : `${biasFilter} Candlestick Patterns (${patternList.length})`}
                    </h2>
                    <p className="text-xs text-[#5B6472]">
                      {biasFilter === 'All'
                        ? 'Open multiple patterns together to compare reversal, continuation, and indecision formations side by side.'
                        : `Showing ${biasFilter.toLowerCase()} patterns from the roadmap. Open multiple cards together to compare them.`}
                    </p>
                  </div>
                  {patternList.map((stage) =>
                    renderStageCard(stage, `P${String(stage.order - 6).padStart(2, '0')}`),
                  )}
                </section>
              )}

              {sipList.length > 0 && (
                <section className="space-y-4 pt-2">
                  <div className="px-1">
                    <h2 className="text-base font-bold text-[#111827]">
                      Part 3. Long-Term Investing
                    </h2>
                    <p className="text-xs text-[#5B6472]">
                      Build steady compounding habits alongside your chart study.
                    </p>
                  </div>
                  {sipList.map((stage) => renderStageCard(stage, 'SIP'))}
                  <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 sm:p-5">
                    <InlineSipCalculator />
                  </div>
                </section>
              )}
            </>
          )}
        </div>

        {/* Sticky collapsible Private Study Notes sidebar */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden">
          <button
            type="button"
            onClick={() => {
              if (notesSwipeHandledRef.current) {
                notesSwipeHandledRef.current = false;
                return;
              }
              setNotesOpen((open) => !open);
            }}
            onTouchStart={(e) => {
              const t = e.touches[0];
              notesTouchStartRef.current = { x: t.clientX, y: t.clientY };
              notesSwipeHandledRef.current = false;
            }}
            onTouchEnd={(e) => {
              const start = notesTouchStartRef.current;
              notesTouchStartRef.current = null;
              if (!start || e.changedTouches.length === 0) return;
              const t = e.changedTouches[0];
              const dx = t.clientX - start.x;
              const dy = t.clientY - start.y;
              if (Math.abs(dy) >= 24 && Math.abs(dy) >= Math.abs(dx)) {
                notesSwipeHandledRef.current = true;
                setNotesOpen(dy > 0);
              } else if (Math.abs(dx) >= 32) {
                notesSwipeHandledRef.current = true;
                setNotesOpen(dx > 0);
              }
            }}
            aria-expanded={notesOpen}
            className="w-full px-5 sm:px-6 min-h-[56px] py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAFBFD] transition-colors touch-pan-y select-none"
          >
            <h2 className="text-base sm:text-lg font-semibold text-[#111827] truncate">
              Private Study Notes
            </h2>
            <ChevronDown
              className={`w-5 h-5 text-[#64748B] shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                notesOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <div
            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              notesOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="overflow-hidden">
              <div className="border-t border-[#E5E7EB] p-5 sm:p-6">
                <p className="text-xs text-[#5B6472] leading-relaxed">
                  Saved privately on this device. No login or email required.
                </p>

                <textarea
                  value={draftNotes}
                  onChange={(e) => setDraftNotes(e.target.value)}
                  maxLength={MAX_NOTES_LEN}
                  rows={8}
                  tabIndex={notesOpen ? 0 : -1}
                  placeholder="Compare candlestick setups, write down entry/stop rules, or plan your monthly SIP date..."
                  className="mt-4 w-full rounded-xl border border-[#D1D5DB] bg-[#FAFBFD] p-3.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] leading-relaxed resize-y focus:bg-white transition-colors"
                />

                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-xs text-[#5B6472] font-mono tabular-nums">
                    {draftNotes.length}/{MAX_NOTES_LEN}
                  </span>
                  <button
                    type="button"
                    tabIndex={notesOpen ? 0 : -1}
                    onClick={() => void handleSaveNotes()}
                    disabled={savingNotes || draftNotes === notes}
                    className="inline-flex items-center gap-2 px-4 min-h-[42px] rounded-xl bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-50 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {savingNotes ? 'Saving...' : savedNotice ? 'Saved' : 'Save Notes'}
                  </button>
                </div>

                <div className="mt-5 pt-4 border-t border-[#F1F5F9]">
                  <div className="text-xs font-semibold text-[#111827] mb-2">Quick jump</div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href="#pat-bullish-harami"
                      tabIndex={notesOpen ? 0 : -1}
                      className="text-xs font-medium text-[#0F766E] hover:underline"
                    >
                      First pattern
                    </a>
                    <span className="text-xs text-[#CBD5E1]" aria-hidden="true">·</span>
                    <a
                      href="#pat-tri-star"
                      tabIndex={notesOpen ? 0 : -1}
                      className="text-xs font-medium text-[#0F766E] hover:underline"
                    >
                      Tri-Star
                    </a>
                    <span className="text-xs text-[#CBD5E1]" aria-hidden="true">·</span>
                    <a
                      href="#how-to-start-sip"
                      tabIndex={notesOpen ? 0 : -1}
                      className="text-xs font-medium text-[#0F766E] hover:underline"
                    >
                      Start an SIP
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
