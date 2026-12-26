import { useState, useMemo } from 'react';
import { ExternalLink, Bookmark, Calculator } from 'lucide-react';
import {
  TRADINGVIEW_SYMBOLS,
  TIMEFRAME_OPTIONS,
  TRADINGVIEW_TOOLS,
  buildTradingViewChartUrl,
} from '../data/tradingData';

import type { ExperienceMode } from '../lib/clientSession';

interface ToolsViewProps {
  mode: ExperienceMode;
  savedToolIds: string[];
  onToggleSaveTool: (toolId: string) => Promise<void>;
}

export function ToolsView({ mode, savedToolIds, onToggleSaveTool }: ToolsViewProps) {
  const isPro = mode === 'pro';
  const [symbol, setSymbol] = useState(TRADINGVIEW_SYMBOLS[0].symbol);
  const [customSymbol, setCustomSymbol] = useState('');
  const [interval, setInterval] = useState('D');
  const [toolFilter, setToolFilter] = useState<'All' | 'Saved' | 'Charts' | 'Screeners' | 'Research' | 'Practice'>('All');

  // Position sizing calculator state
  const [accountSize, setAccountSize] = useState('5000');
  const [riskPercent, setRiskPercent] = useState('1');
  const [entryPrice, setEntryPrice] = useState('100');
  const [stopPrice, setStopPrice] = useState('96');

  const activeSymbol = customSymbol.trim() ? customSymbol.trim().toUpperCase() : symbol;
  const chartUrl = buildTradingViewChartUrl(activeSymbol, interval);

  const sizing = useMemo(() => {
    const acct = parseFloat(accountSize);
    const riskPct = parseFloat(riskPercent);
    const entry = parseFloat(entryPrice);
    const stop = parseFloat(stopPrice);
    if (
      !Number.isFinite(acct) || acct <= 0 ||
      !Number.isFinite(riskPct) || riskPct <= 0 ||
      !Number.isFinite(entry) || entry <= 0 ||
      !Number.isFinite(stop) || stop <= 0 ||
      entry === stop
    ) {
      return null;
    }
    const maxRiskDollars = (acct * riskPct) / 100;
    const perUnitRisk = Math.abs(entry - stop);
    const units = maxRiskDollars / perUnitRisk;
    const positionValue = units * entry;
    const direction = entry > stop ? 'Long' : 'Short';
    const oneRTarget = direction === 'Long' ? entry + perUnitRisk : entry - perUnitRisk;
    const twoRTarget = direction === 'Long' ? entry + perUnitRisk * 2 : entry - perUnitRisk * 2;
    const threeRTarget = direction === 'Long' ? entry + perUnitRisk * 3 : entry - perUnitRisk * 3;
    const stopPct = (perUnitRisk / entry) * 100;
    return {
      maxRiskDollars,
      perUnitRisk,
      units,
      positionValue,
      direction,
      oneRTarget,
      twoRTarget,
      threeRTarget,
      stopPct,
    };
  }, [accountSize, riskPercent, entryPrice, stopPrice]);

  const visibleTools = TRADINGVIEW_TOOLS.filter((tool) => {
    if (toolFilter === 'All') return true;
    if (toolFilter === 'Saved') return savedToolIds.includes(tool.id);
    return tool.category === toolFilter;
  });

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Live TradingView Launcher */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-2xl p-5 sm:p-7 flex flex-col justify-between gap-5">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] text-balance">
              TradingView Chart Launcher
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-[#5B6472] leading-relaxed">
              Select a market and timeframe to jump straight into a live TradingView chart with candlesticks ready to inspect.
            </p>

            {/* Symbol buttons */}
            <div className="mt-5">
              <div className="text-xs font-semibold text-[#5B6472] mb-2">Popular symbols</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {TRADINGVIEW_SYMBOLS.map((item) => {
                  const selected = !customSymbol.trim() && symbol === item.symbol;
                  return (
                    <button
                      key={item.symbol}
                      type="button"
                      onClick={() => {
                        setSymbol(item.symbol);
                        setCustomSymbol('');
                      }}
                      className={`min-h-[48px] px-3 py-2 rounded-xl border text-left transition-colors ${
                        selected
                          ? 'bg-[#0F766E] border-[#0F766E] text-white'
                          : 'bg-white border-[#E5E7EB] text-[#111827] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <span className="block text-sm font-semibold font-mono leading-tight">
                        {item.label}
                      </span>
                      <span
                        className={`block text-[11px] truncate ${
                          selected ? 'text-white/80' : 'text-[#5B6472]'
                        }`}
                      >
                        {item.market}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom symbol + timeframe row */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="custom-tv-symbol" className="block text-xs font-semibold text-[#5B6472] mb-1.5">
                  Or type any TradingView ticker
                </label>
                <input
                  id="custom-tv-symbol"
                  type="text"
                  maxLength={32}
                  value={customSymbol}
                  onChange={(e) => setCustomSymbol(e.target.value)}
                  placeholder="e.g. NASDAQ:MSFT"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D1D5DB] text-sm font-mono text-[#111827] placeholder:text-[#9CA3AF]"
                />
              </div>
              <div>
                <div className="text-xs font-semibold text-[#5B6472] mb-1.5">Timeframe</div>
                <div className="grid grid-cols-5 gap-1 p-1 bg-[#F1F5F9] rounded-xl">
                  {TIMEFRAME_OPTIONS.map((tf) => (
                    <button
                      key={tf.value}
                      type="button"
                      onClick={() => setInterval(tf.value)}
                      className={`min-h-[36px] rounded-lg text-xs font-mono font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        interval === tf.value
                          ? 'bg-white text-[#111827] shadow-sm'
                          : 'text-[#5B6472] hover:text-[#111827]'
                      }`}
                    >
                      {tf.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#F1F5F9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-[#5B6472] font-mono truncate">
              {activeSymbol} · {TIMEFRAME_OPTIONS.find((t) => t.value === interval)?.label}
            </div>
            <a
              href={chartUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 min-h-[48px] rounded-xl bg-[#111827] hover:bg-[#1F2937] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Launch on TradingView
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Beginner Position Size Calculator */}
        <div className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-2xl p-5 sm:p-7 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 text-[#0F766E] mb-1">
              <Calculator className="w-4 h-4 shrink-0" />
              <span className="text-xs font-semibold">Risk sizing tool</span>
            </div>
            <h2 className="text-xl font-bold text-[#111827]">Position Size Calculator</h2>
            <p className="mt-1 text-xs text-[#5B6472] leading-relaxed">
              Calculate unit size before entering so a stop-loss stays within your planned risk limit.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="calc-acct" className="block text-xs font-medium text-[#5B6472] mb-1">
                  Account ($)
                </label>
                <input
                  id="calc-acct"
                  type="number"
                  min="1"
                  step="any"
                  value={accountSize}
                  onChange={(e) => setAccountSize(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#D1D5DB] text-sm font-mono tabular-nums text-[#111827]"
                />
              </div>
              <div>
                <label htmlFor="calc-risk" className="block text-xs font-medium text-[#5B6472] mb-1">
                  Risk (%)
                </label>
                <input
                  id="calc-risk"
                  type="number"
                  min="0.1"
                  max="10"
                  step="0.1"
                  value={riskPercent}
                  onChange={(e) => setRiskPercent(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#D1D5DB] text-sm font-mono tabular-nums text-[#111827]"
                />
              </div>
              <div>
                <label htmlFor="calc-entry" className="block text-xs font-medium text-[#5B6472] mb-1">
                  Entry price
                </label>
                <input
                  id="calc-entry"
                  type="number"
                  min="0"
                  step="any"
                  value={entryPrice}
                  onChange={(e) => setEntryPrice(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#D1D5DB] text-sm font-mono tabular-nums text-[#111827]"
                />
              </div>
              <div>
                <label htmlFor="calc-stop" className="block text-xs font-medium text-[#5B6472] mb-1">
                  Stop-loss
                </label>
                <input
                  id="calc-stop"
                  type="number"
                  min="0"
                  step="any"
                  value={stopPrice}
                  onChange={(e) => setStopPrice(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#D1D5DB] text-sm font-mono tabular-nums text-[#111827]"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] p-4 space-y-3">
            {sizing ? (
              <>
                <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
                  <div>
                    <div className="text-xs text-[#5B6472]">Position units</div>
                    <div className="font-mono font-semibold text-base text-[#111827] tabular-nums">
                      {sizing.units.toFixed(sizing.units < 10 ? 3 : 1)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#5B6472]">Max risk</div>
                    <div className="font-mono font-semibold text-base text-[#B42318] tabular-nums">
                      ${sizing.maxRiskDollars.toFixed(2)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#5B6472]">Total value</div>
                    <div className="font-mono font-semibold text-[#111827] tabular-nums">
                      ${sizing.positionValue.toFixed(0)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#5B6472]">2R target ({sizing.direction})</div>
                    <div className="font-mono font-semibold text-[#0F766E] tabular-nums">
                      ${sizing.twoRTarget.toFixed(2)}
                    </div>
                  </div>
                </div>
                {isPro && (
                  <div className="pt-2.5 border-t border-[#E5E7EB] grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
                    <div>
                      <span className="text-[#5B6472] block">Stop %</span>
                      <span className="font-semibold text-[#B42318]">
                        {sizing.stopPct.toFixed(2)}%
                      </span>
                    </div>
                    <div>
                      <span className="text-[#5B6472] block">1R / 3R</span>
                      <span className="font-semibold text-[#111827]">
                        {sizing.oneRTarget.toFixed(1)} / {sizing.threeRTarget.toFixed(1)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#5B6472] block">BE WR (2R)</span>
                      <span className="font-semibold text-[#0F766E]">33.3%</span>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <p className="text-xs text-[#5B6472]">
                Enter positive account, entry, and stop-loss values where entry differs from stop-loss.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* TradingView Tools Directory */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-[#111827]">Essential TradingView Tools</h2>
          <div className="inline-flex items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-xl overflow-x-auto max-w-full">
            {(['All', 'Saved', 'Charts', 'Practice', 'Screeners', 'Research'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setToolFilter(tab)}
                className={`px-3 min-h-[34px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  toolFilter === tab
                    ? 'bg-white text-[#111827] shadow-sm'
                    : 'text-[#5B6472] hover:text-[#111827]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {visibleTools.length === 0 ? (
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-8 text-center">
            <p className="text-sm text-[#5B6472]">No saved tools yet. Bookmark any card to keep it here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleTools.map((tool) => {
              const saved = savedToolIds.includes(tool.id);
              return (
                <article
                  key={tool.id}
                  className="bg-white border border-[#E5E7EB] rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs text-[#5B6472]">{tool.category}</span>
                      <button
                        type="button"
                        onClick={() => void onToggleSaveTool(tool.id)}
                        aria-label={saved ? `Remove ${tool.name} bookmark` : `Bookmark ${tool.name}`}
                        className={`min-w-[36px] min-h-[36px] -mr-2 -mt-2 rounded-lg flex items-center justify-center transition-colors ${
                          saved ? 'text-[#0F766E]' : 'text-[#94A3B8] hover:text-[#111827]'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-[#111827]">{tool.name}</h3>
                    <p className="mt-1.5 text-sm text-[#5B6472] leading-relaxed">
                      {tool.description}
                    </p>
                    <p className="mt-3 text-xs text-[#334155] leading-relaxed bg-[#F8FAFC] rounded-lg p-3">
                      Tip: {tool.beginnerTip}
                    </p>
                  </div>

                  <a
                    href={tool.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 min-h-[44px] rounded-xl border border-[#E5E7EB] hover:bg-[#F8FAFC] text-sm font-semibold text-[#111827] transition-colors whitespace-nowrap shrink-0"
                  >
                    Open Tool
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
