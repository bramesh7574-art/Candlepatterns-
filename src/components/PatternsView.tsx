import { useState } from 'react';
import { ArrowUpRight, ArrowDownRight, Minus, ExternalLink, X, Check } from 'lucide-react';
import { CANDLESTICK_PATTERNS, CandlestickPattern } from '../data/tradingData';
import { CandlestickPatternSvg } from './CandlestickSvg';
import type { ExperienceMode } from '../lib/clientSession';

type BiasFilter = 'All' | 'Bullish' | 'Bearish' | 'Indecision';

function BiasLabel({ bias }: { bias: CandlestickPattern['bias'] }) {
  if (bias === 'Bullish') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E]">
        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
        Bullish
      </span>
    );
  }
  if (bias === 'Bearish') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B42318]">
        <ArrowDownRight className="w-3.5 h-3.5 shrink-0" />
        Bearish
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#475569]">
      <Minus className="w-3.5 h-3.5 shrink-0" />
      Indecision
    </span>
  );
}

export function PatternsView({ mode }: { mode: ExperienceMode }) {
  const isPro = mode === 'pro';
  const [filter, setFilter] = useState<BiasFilter>('All');
  const [selected, setSelected] = useState<CandlestickPattern | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const visible =
    filter === 'All'
      ? CANDLESTICK_PATTERNS
      : CANDLESTICK_PATTERNS.filter((p) => p.bias === filter);

  return (
    <div className="space-y-6">
      <section className="bg-white border border-[#E5E7EB] rounded-2xl p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] text-balance">
              {isPro ? 'Technical Pattern Library' : 'Candlestick Pattern Charts'}
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-[#5B6472] leading-relaxed">
              {isPro
                ? 'Evaluate multi-bar structure, primary timeframes, trigger confirmation rules, and invalidation traps across all setups.'
                : 'Simple visual setups with plain-English takeaways. Tap any card to review what to look for and practice live.'}
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-xl self-start sm:self-auto overflow-x-auto max-w-full">
            {(['All', 'Bullish', 'Bearish', 'Indecision'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 min-h-[36px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  filter === tab
                    ? 'bg-white text-[#111827] shadow-sm'
                    : 'text-[#5B6472] hover:text-[#111827]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visible.map((pattern) => (
          <article
            key={pattern.id}
            className="group bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden flex flex-col hover:border-[#CBD5E1] transition-colors"
          >
            <button
              type="button"
              onClick={() => setSelected(pattern)}
              className="text-left flex-1 flex flex-col focus:outline-none"
            >
              <div className="aspect-[4/3] w-full bg-[#F8FAFC] overflow-hidden border-b border-[#F1F5F9]">
                {pattern.image && !failedImages[pattern.id] ? (
                  <img
                    src={pattern.image}
                    alt={pattern.imageAlt || pattern.name}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [pattern.id]: true }))
                    }
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                ) : pattern.svgKind ? (
                  <CandlestickPatternSvg kind={pattern.svgKind} interactive={false} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-4 text-xs text-[#5B6472]">
                    {pattern.name}
                  </div>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 text-xs text-[#5B6472]">
                  <BiasLabel bias={pattern.bias} />
                  <span>
                    {pattern.category} · {pattern.candlesCount}
                  </span>
                </div>

                <h2 className="mt-2 text-lg font-semibold text-[#111827] leading-snug">
                  {pattern.name}
                </h2>
                <p className="mt-1.5 text-sm text-[#5B6472] leading-relaxed flex-1">
                  {pattern.summary}
                </p>

                <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-xs text-[#5B6472]">
                  <span className="truncate font-mono">
                    {isPro ? `${pattern.tvSymbol} · ${pattern.tvInterval}` : pattern.contextLabel}
                  </span>
                  <span className="font-semibold text-[#0F766E] shrink-0 ml-2">
                    {isPro ? 'Specs' : 'Takeaways'}
                  </span>
                </div>
              </div>
            </button>
          </article>
        ))}
      </div>

      {/* Pattern detail modal / mobile bottom sheet */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={selected.name}
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-2xl shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile grab handle */}
            <div className="sm:hidden flex justify-center pt-3">
              <div className="w-10 h-1.5 rounded-full bg-[#CBD5E1]" />
            </div>

            <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm px-5 sm:px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#5B6472]">
                  <BiasLabel bias={selected.bias} />
                  <span aria-hidden="true">·</span>
                  <span>{selected.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selected.candlesCount}</span>
                </div>
                <h2 className="text-xl font-bold text-[#111827] mt-0.5">{selected.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close detail"
                className="min-w-[44px] min-h-[44px] rounded-xl hover:bg-[#F1F5F9] flex items-center justify-center text-[#5B6472] transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F8FAFC]">
                {selected.image && !failedImages[selected.id] ? (
                  <img
                    src={selected.image}
                    alt={selected.imageAlt || selected.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : selected.svgKind ? (
                  <CandlestickPatternSvg kind={selected.svgKind} interactive />
                ) : null}
              </div>

              <p className="text-sm sm:text-base text-[#111827] leading-relaxed">
                {selected.summary}
              </p>

              <div>
                <h3 className="text-sm font-semibold text-[#111827] mb-2.5">
                  {isPro ? 'Confluence & confirmation criteria' : 'Key takeaways'}
                </h3>
                <ul className="space-y-2">
                  {selected.spotIt.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm text-[#374151] leading-relaxed">
                      <Check className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {isPro ? (
                <div className="rounded-xl bg-[#0F172A] text-white p-4 space-y-1.5">
                  <div className="text-xs font-mono text-[#5EEAD4]">
                    FAILURE MODE &amp; INVALIDATION
                  </div>
                  <p className="text-sm text-white/90 leading-relaxed">
                    {selected.mistake}
                  </p>
                </div>
              ) : (
                <div className="rounded-xl bg-[#FEF3F2] border border-[#FECACA] p-4">
                  <div className="text-xs font-semibold text-[#B42318] mb-1">
                    Common beginner mistake
                  </div>
                  <p className="text-sm text-[#7F1D1D] leading-relaxed">
                    {selected.mistake}
                  </p>
                </div>
              )}

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-[#5B6472] font-mono">
                  Chart target: {selected.tvSymbol} · {selected.tvInterval}
                </div>
                <a
                  href={selected.tvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  Open on TradingView
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
