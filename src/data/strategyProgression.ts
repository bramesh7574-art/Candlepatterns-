import { buildTradingViewChartUrl } from './tradingData';
import type { SvgPatternKind } from '../components/CandlestickSvg';

export type ProgressionStageGroup =
  | 'Foundations'
  | 'Single Bar'
  | 'Two Bar'
  | 'Three Bar'
  | 'Continuation'
  | 'Risk & SIP';

export interface StrategyProgressionSetup {
  stepNumber: number;
  id: string;
  title: string;
  group: ProgressionStageGroup;
  bias: 'Bullish' | 'Bearish' | 'Indecision' | 'Neutral';
  buildsOn: string;
  conceptFocus: string;
  beginnerSummary: string;
  beginnerTakeaways: string[];
  proProtocol: string;
  invalidationRule: string;
  tvSymbol: string;
  tvInterval: string;
  tvUrl: string;
  patternId?: string;
  svgPattern?: SvgPatternKind;
  svgPreview?: 'anatomy' | 'risk' | 'sip';
}

export const STRATEGY_PROGRESSION_GROUPS: ('All' | ProgressionStageGroup)[] = [
  'All',
  'Foundations',
  'Single Bar',
  'Two Bar',
  'Three Bar',
  'Continuation',
  'Risk & SIP',
];

export const STRATEGY_PROGRESSION_SETUPS: StrategyProgressionSetup[] = [
  {
    stepNumber: 1,
    id: 'prog-01-anatomy',
    title: 'Candlestick Anatomy & Order Types',
    group: 'Foundations',
    bias: 'Neutral',
    buildsOn: 'Starting point',
    conceptFocus: 'OHLC body, wicks, limit & stop orders',
    beginnerSummary:
      'Every candlestick shows four prices over one period: Open, High, Low, and Close. Understanding bodies versus wicks is the base for every setup ahead.',
    beginnerTakeaways: [
      'A green body means price closed higher than it opened; red means lower.',
      'Long wicks show price levels that buyers or sellers pushed away.',
      'Use limit orders to control entry price and stop-losses to cap downside.',
    ],
    proProtocol:
      'Anchor execution to OHLC structure: read close location value (CLV) relative to the session range and attach OCO stop/limit brackets prior to entry.',
    invalidationRule: 'Never enter a market order without a pre-defined stop price.',
    tvSymbol: 'AMEX:SPY',
    tvInterval: 'D',
    tvUrl: buildTradingViewChartUrl('AMEX:SPY', 'D'),
    svgPreview: 'anatomy',
  },
  {
    stepNumber: 2,
    id: 'prog-02-breakout-structure',
    title: 'Support, Resistance & Breakout Structure',
    group: 'Foundations',
    bias: 'Bullish',
    buildsOn: 'Step 1 (Anatomy)',
    conceptFocus: 'Horizontal zones & breakout confirmation',
    beginnerSummary:
      'Patterns only matter at meaningful chart locations. Learn to spot floors (support), ceilings (resistance), and clean breakout closes.',
    beginnerTakeaways: [
      'Support is a zone where buyers previously stepped in repeatedly.',
      'Resistance is a ceiling where rallies stalled before.',
      'Wait for a full candle close past a zone instead of chasing wicks.',
    ],
    proProtocol:
      'Map HTF supply/demand bands first. Validate breakouts with expanding volume and a clean retest hold above prior resistance turning support.',
    invalidationRule: 'Close back inside the prior range invalidates breakout momentum.',
    tvSymbol: 'BINANCE:BTCUSDT',
    tvInterval: '240',
    tvUrl: buildTradingViewChartUrl('BINANCE:BTCUSDT', '240'),
    svgPattern: 'breakout-trend',
  },
  {
    stepNumber: 3,
    id: 'prog-03-doji',
    title: 'Doji',
    group: 'Foundations',
    bias: 'Indecision',
    buildsOn: 'Step 2 (Key Zones)',
    conceptFocus: 'Pure balance between buyers and sellers',
    beginnerSummary:
      'A Doji opens and closes at virtually the same price, forming a cross. At a support or resistance zone, it warns that the current move is pausing.',
    beginnerTakeaways: [
      'Think of a Doji as a tie match—neither side won the bar.',
      'Ignore Doji candles stuck in choppy sideways noise.',
      'Watch which direction the very next candle breaks out.',
    ],
    proProtocol:
      'Treat Doji prints at stretched HTF extensions as momentum exhaustion alerts; trigger only on directional break of the Doji high/low range.',
    invalidationRule: 'Opposite-side breach of the Doji wick range cancels the bias.',
    tvSymbol: 'NASDAQ:NVDA',
    tvInterval: '240',
    tvUrl: buildTradingViewChartUrl('NASDAQ:NVDA', '240'),
    patternId: 'doji-indecision',
    svgPattern: 'doji',
  },
  {
    stepNumber: 4,
    id: 'prog-04-spinning-top',
    title: 'Spinning Top',
    group: 'Foundations',
    bias: 'Indecision',
    buildsOn: 'Step 3 (Doji)',
    conceptFocus: 'Active two-way volatility without a winner',
    beginnerSummary:
      'Similar to a Doji but with a small visible body and long wicks on both sides. It shows buyers and sellers pushing hard without taking control.',
    beginnerTakeaways: [
      'A tiny centered body with balanced upper and lower shadows signals cooling momentum.',
      'Wait for price to clear either wick before picking a direction.',
    ],
    proProtocol:
      'Use Spinning Tops after directional legs to tighten trailing stops or anticipate range expansion once the high-low envelope resolves.',
    invalidationRule: 'No trade while price remains trapped inside the wicks.',
    tvSymbol: 'NASDAQ:AAPL',
    tvInterval: '60',
    tvUrl: buildTradingViewChartUrl('NASDAQ:AAPL', '60'),
    patternId: 'spinning-top',
    svgPattern: 'spinning-top',
  },
  {
    stepNumber: 5,
    id: 'prog-05-marubozu',
    title: 'Marubozu',
    group: 'Single Bar',
    bias: 'Bullish',
    buildsOn: 'Step 4 (Indecision vs Conviction)',
    conceptFocus: 'Full-bodied one-sided trend control',
    beginnerSummary:
      'The exact opposite of a Doji: a tall solid candle with almost no wicks. One side controlled price cleanly from open to close.',
    beginnerTakeaways: [
      'Shows strong conviction when launching off a key support or breakout level.',
      'The halfway mark of a big Marubozu often acts as a minor pullback floor.',
    ],
    proProtocol:
      'Avoid chasing extended closes; look for shallow retraces toward the 50% body midpoint with tight invalidation below the opening print.',
    invalidationRule: 'Full close below the Marubozu origin invalidates expansion.',
    tvSymbol: 'AMEX:SPY',
    tvInterval: '60',
    tvUrl: buildTradingViewChartUrl('AMEX:SPY', '60'),
    patternId: 'bullish-marubozu',
    svgPattern: 'marubozu',
  },
  {
    stepNumber: 6,
    id: 'prog-06-hammer',
    title: 'Hammer',
    group: 'Single Bar',
    bias: 'Bullish',
    buildsOn: 'Step 5 (Single-Bar Control)',
    conceptFocus: 'Downside wick rejection at support',
    beginnerSummary:
      'After a drop, sellers push price sharply down, then buyers storm back to close near the top—leaving a long lower wick like a hammer.',
    beginnerTakeaways: [
      'Lower wick should be at least twice as long as the small top body.',
      'Best located right on a clear support floor after several red bars.',
    ],
    proProtocol:
      'Confirm liquidity sweep below prior swing low followed by strong bullish CLV; enter above Hammer high with stop buffered under the rejection wick.',
    invalidationRule: 'Break below the Hammer lower wick invalidates buyer defense.',
    tvSymbol: 'NASDAQ:AAPL',
    tvInterval: '60',
    tvUrl: buildTradingViewChartUrl('NASDAQ:AAPL', '60'),
    patternId: 'hammer-reversal',
    svgPattern: 'hammer',
  },
  {
    stepNumber: 7,
    id: 'prog-07-hanging-man',
    title: 'Hanging Man',
    group: 'Single Bar',
    bias: 'Bearish',
    buildsOn: 'Step 6 (Hammer Shape & Context)',
    conceptFocus: 'Same candle shape reversed by location',
    beginnerSummary:
      'Identical shape to a Hammer, but showing up at the top of a rally. That deep intraday dip warns buyers are losing effortless control.',
    beginnerTakeaways: [
      'Context changes meaning: low in a downtrend = Hammer; high in an uptrend = Hanging Man.',
      'Wait for the next candle to close lower to confirm sellers took over.',
    ],
    proProtocol:
      'Require a bearish close beneath the Hanging Man real body on elevated volume before considering shorts; never fade a strong breakout blindly.',
    invalidationRule: 'New close above the Hanging Man high cancels the exhaustion signal.',
    tvSymbol: 'NASDAQ:QQQ',
    tvInterval: 'D',
    tvUrl: buildTradingViewChartUrl('NASDAQ:QQQ', 'D'),
    patternId: 'hanging-man',
    svgPattern: 'hanging-man',
  },
  {
    stepNumber: 8,
    id: 'prog-08-inverted-hammer',
    title: 'Inverted Hammer',
    group: 'Single Bar',
    bias: 'Bullish',
    buildsOn: 'Step 6 (Wick Rejections)',
    conceptFocus: 'Early upside probe after a sell-off',
    beginnerSummary:
      'A small body near the low with a tall upper wick at the bottom of a downtrend. Buyers tested higher prices early—now watch if they finish the job next bar.',
    beginnerTakeaways: [
      'Upper wick should be at least 2x the small lower body.',
      'Always wait for a solid green candle afterward before buying.',
    ],
    proProtocol:
      'Interpret as initial demand absorption testing overhead supply; trigger long only on a clean close above the small body or upper midpoint.',
    invalidationRule: 'Drop below the Inverted Hammer low negates early accumulation.',
    tvSymbol: 'BINANCE:ETHUSDT',
    tvInterval: '240',
    tvUrl: buildTradingViewChartUrl('BINANCE:ETHUSDT', '240'),
    patternId: 'inverted-hammer',
    svgPattern: 'inverted-hammer',
  },
  {
    stepNumber: 9,
    id: 'prog-09-shooting-star',
    title: 'Shooting Star',
    group: 'Single Bar',
    bias: 'Bearish',
    buildsOn: 'Step 8 (Inverted Shape at Top)',
    conceptFocus: 'Upper-wick rejection into resistance',
    beginnerSummary:
      'Like an Inverted Hammer appearing at the top of an uptrend. Buyers tried to push higher into resistance, then sellers slammed price right back down.',
    beginnerTakeaways: [
      'Long upper shadow poking into resistance shows eager sellers waiting.',
      'Stronger when the next bar breaks beneath the Shooting Star low.',
    ],
    proProtocol:
      'Best near major HTF resistance or failed breakout spikes. Place stop cleanly above the rejection high and target nearest demand imbalance.',
    invalidationRule: 'Close above the Shooting Star upper wick invalidates rejection.',
    tvSymbol: 'NASDAQ:TSLA',
    tvInterval: '60',
    tvUrl: buildTradingViewChartUrl('NASDAQ:TSLA', '60'),
    patternId: 'shooting-star',
    svgPattern: 'shooting-star',
  },
  {
    stepNumber: 10,
    id: 'prog-10-bullish-harami',
    title: 'Bullish Harami',
    group: 'Two Bar',
    bias: 'Bullish',
    buildsOn: 'Step 9 (Single → Two-Candle Shift)',
    conceptFocus: 'Selling bar loses pace inside mother body',
    beginnerSummary:
      'A tall red candle followed by a tiny green candle tucked completely inside the red body. It signals selling momentum suddenly braking.',
    beginnerTakeaways: [
      'Candle 2 must stay completely inside Candle 1’s real body.',
      'Treat it as a yellow caution light—let Candle 3 prove buyers are back.',
    ],
    proProtocol:
      'Monitor volatility compression at support. Anticipate directional trigger above the mother bar midpoint with invalidation under bar 1 low.',
    invalidationRule: 'Breakdown below the tall red mother low invalidates compression.',
    tvSymbol: 'AMEX:SPY',
    tvInterval: 'D',
    tvUrl: buildTradingViewChartUrl('AMEX:SPY', 'D'),
    patternId: 'bullish-harami',
    svgPattern: 'bullish-harami',
  },
  {
    stepNumber: 11,
    id: 'prog-11-bearish-harami',
    title: 'Bearish Harami',
    group: 'Two Bar',
    bias: 'Bearish',
    buildsOn: 'Step 10 (Bullish Harami)',
    conceptFocus: 'Buying rally pauses inside green mother bar',
    beginnerSummary:
      'The mirror image at the top of an uptrend: a big green candle followed by a small red bar resting inside it, hinting buyers are stalling.',
    beginnerTakeaways: [
      'Shows buyers stopped making fresh progress at resistance.',
      'A close below the small red bar strengthens the warning.',
    ],
    proProtocol:
      'Combine with HTF supply zone or negative momentum divergence. Wait for a confirmed LTF breakdown beneath the Harami low before shorting.',
    invalidationRule: 'Close above the tall green mother high resets bullish momentum.',
    tvSymbol: 'NASDAQ:AAPL',
    tvInterval: 'D',
    tvUrl: buildTradingViewChartUrl('NASDAQ:AAPL', 'D'),
    patternId: 'bearish-harami',
    svgPattern: 'bearish-harami',
  },
  {
    stepNumber: 12,
    id: 'prog-12-inside-bar',
    title: 'Inside Bar',
    group: 'Two Bar',
    bias: 'Indecision',
    buildsOn: 'Step 11 (Harami Range Containment)',
    conceptFocus: 'Tight volatility coil before breakout',
    beginnerSummary:
      'Unlike a Harami (body only), an Inside Bar keeps its entire high and low tucked inside the prior candle. Think of a coiled spring building energy.',
    beginnerTakeaways: [
      'Mark both the mother bar high and low as breakout lines.',
      'Breaks in the direction of the bigger trend tend to follow through cleaner.',
    ],
    proProtocol:
      'Use multi-bar inside clusters for tight-risk expansion entries. Execute stop-orders slightly beyond the mother boundary aligned with HTF trend.',
    invalidationRule: 'False break returning cleanly past mother midpoint flags trap risk.',
    tvSymbol: 'AMEX:SPY',
    tvInterval: 'D',
    tvUrl: buildTradingViewChartUrl('AMEX:SPY', 'D'),
    svgPattern: 'inside-bar',
  },
  {
    stepNumber: 13,
    id: 'prog-13-tweezer-bottom',
    title: 'Tweezer Bottom',
    group: 'Two Bar',
    bias: 'Bullish',
    buildsOn: 'Step 12 (Matched Boundaries)',
    conceptFocus: 'Double floor defense across two bars',
    beginnerSummary:
      'Two back-to-back candles hit almost the exact same low—first red, then green—showing buyers defending a clear price floor twice.',
    beginnerTakeaways: [
      'Matching lows act like a double-tested support line.',
      'Give stop-losses a tiny buffer below the low to avoid normal wiggle.',
    ],
    proProtocol:
      'High-probability when the second bar sweeps marginally lower and closes strong above the prior body high; align with key horizontal demand.',
    invalidationRule: 'Decisive close beneath the matched low breaks buyer defense.',
    tvSymbol: 'AMEX:SPY',
    tvInterval: '60',
    tvUrl: buildTradingViewChartUrl('AMEX:SPY', '60'),
    patternId: 'tweezer-bottom',
    svgPattern: 'tweezer-bottom',
  },
  {
    stepNumber: 14,
    id: 'prog-14-tweezer-top',
    title: 'Tweezer Top',
    group: 'Two Bar',
    bias: 'Bearish',
    buildsOn: 'Step 13 (Tweezer Bottom)',
    conceptFocus: 'Double ceiling rejection across two bars',
    beginnerSummary:
      'Two consecutive candles fail at virtually the exact same high—first green, then red—showing firm overhead sellers capping price.',
    beginnerTakeaways: [
      'Avoid drawing tweezers in flat midday noise; look after a steady climb.',
      'Second candle closing weak confirms buyers could not break through.',
    ],
    proProtocol:
      'Validate against prior daily swing highs or psychological round levels. Enter on break of bar 2 low with tight stop above matched highs.',
    invalidationRule: 'Clean close above the shared resistance ceiling voids the setup.',
    tvSymbol: 'OANDA:XAUUSD',
    tvInterval: '60',
    tvUrl: buildTradingViewChartUrl('OANDA:XAUUSD', '60'),
    patternId: 'tweezer-top',
    svgPattern: 'tweezer-top',
  },
  {
    stepNumber: 15,
    id: 'prog-15-piercing-line',
    title: 'Piercing Line',
    group: 'Two Bar',
    bias: 'Bullish',
    buildsOn: 'Step 13 (Stronger Bounce Force)',
    conceptFocus: 'Gap-down recovery closing past 50% midpoint',
    beginnerSummary:
      'After a steep red candle, a green bar opens lower and pushes forcefully back above the halfway point of yesterday’s red body.',
    beginnerTakeaways: [
      'Always check the 50% midpoint—if it falls short, conviction is weak.',
      'Stronger when anchored directly against daily support.',
    ],
    proProtocol:
      'Measures aggressive demand repricing above fair-value midpoint after panic open. Confirm follow-through above bar 1 open on volume.',
    invalidationRule: 'Loss of the green recovery candle low invalidates reversal.',
    tvSymbol: 'AMEX:SPY',
    tvInterval: 'D',
    tvUrl: buildTradingViewChartUrl('AMEX:SPY', 'D'),
    patternId: 'piercing-line',
    svgPattern: 'piercing-line',
  },
  {
    stepNumber: 16,
    id: 'prog-16-dark-cloud-cover',
    title: 'Dark Cloud Cover',
    group: 'Two Bar',
    bias: 'Bearish',
    buildsOn: 'Step 15 (Piercing Line)',
    conceptFocus: 'Gap-up trap dropping under 50% midpoint',
    beginnerSummary:
      'The bearish twin of Piercing Line: after a strong green rally bar, a red candle opens higher and slams below the midpoint of the green body.',
    beginnerTakeaways: [
      'Shows late buyers trapped near the top before sellers took over.',
      'Requires red penetration clearly below 50% of the prior green body.',
    ],
    proProtocol:
      'Look for failure near HTF resistance after emotional gap ups. Stop sits above bar 2 high; confirm weakness on bar 3 staying beneath the red close.',
    invalidationRule: 'Reclaim above the dark cloud opening high negates supply control.',
    tvSymbol: 'NASDAQ:MSFT',
    tvInterval: 'D',
    tvUrl: buildTradingViewChartUrl('NASDAQ:MSFT', 'D'),
    patternId: 'dark-cloud-cover',
    svgPattern: 'dark-cloud-cover',
  },
  {
    stepNumber: 17,
    id: 'prog-17-bullish-engulfing',
    title: 'Bullish Engulfing',
    group: 'Two Bar',
    bias: 'Bullish',
    buildsOn: 'Step 15 (50% → 100% Swallow)',
    conceptFocus: 'Full real-body dominance flipping bias up',
    beginnerSummary:
      'Stepping up from Piercing Line (50%), here the green candle completely wraps the entire prior red body—showing unmistakable buyer strength.',
    beginnerTakeaways: [
      'Green body covers both the open and close of the red bar before it.',
      'Best near clear support with rising volume rather than mid-air.',
    ],
    proProtocol:
      'High-conviction demand shift. Enter on close or slight pullback toward the engulfed body midpoint, invalidating under the pattern low.',
    invalidationRule: 'Close beneath the engulfing bar low cancels buyer control.',
    tvSymbol: 'AMEX:SPY',
    tvInterval: 'D',
    tvUrl: buildTradingViewChartUrl('AMEX:SPY', 'D'),
    patternId: 'bullish-engulfing',
    svgPattern: 'bullish-engulfing',
  },
  {
    stepNumber: 18,
    id: 'prog-18-bearish-engulfing',
    title: 'Bearish Engulfing',
    group: 'Two Bar',
    bias: 'Bearish',
    buildsOn: 'Step 17 (Bullish Engulfing)',
    conceptFocus: 'Full bearish swallow at overhead resistance',
    beginnerSummary:
      'A small green pause bar completely swallowed by a strong red candle. Sellers erase all prior upside progress in a single session.',
    beginnerTakeaways: [
      'Most reliable after a clear climb into a previous swing high.',
      'Avoid shorting tiny lower-timeframe engulfing bars against a big uptrend.',
    ],
    proProtocol:
      'Execute short with HTF resistance confluence; monitor whether sellers defend the upper 50% of the red engulfing body on any retest.',
    invalidationRule: 'Close above the bearish engulfing high voids the reversal.',
    tvSymbol: 'FX:EURUSD',
    tvInterval: '240',
    tvUrl: buildTradingViewChartUrl('FX:EURUSD', '240'),
    patternId: 'bearish-engulfing',
    svgPattern: 'bearish-engulfing',
  },
  {
    stepNumber: 19,
    id: 'prog-19-three-inside-up',
    title: 'Three Inside Up',
    group: 'Three Bar',
    bias: 'Bullish',
    buildsOn: 'Step 10 (Harami + Confirmation Bar)',
    conceptFocus: 'Confirmed Bullish Harami breakout',
    beginnerSummary:
      'Takes the Bullish Harami from Step 10 and adds the missing ingredient: a decisive third green bar closing cleanly above the first red candle open.',
    beginnerTakeaways: [
      'Bar 1 drops, Bar 2 pauses inside, Bar 3 confirms buyers took over.',
      'Much safer than guessing early right after a lone Harami.',
    ],
    proProtocol:
      'Rule-based confirmation trigger removes subjective timing. Stop sits beneath bar 1/2 low while targeting prior HTF swing structure.',
    invalidationRule: 'Return below the inside bar low weakens breakout follow-through.',
    tvSymbol: 'BINANCE:BTCUSDT',
    tvInterval: '240',
    tvUrl: buildTradingViewChartUrl('BINANCE:BTCUSDT', '240'),
    patternId: 'three-inside-up',
    svgPattern: 'three-inside-up',
  },
  {
    stepNumber: 20,
    id: 'prog-20-three-inside-down',
    title: 'Three Inside Down',
    group: 'Three Bar',
    bias: 'Bearish',
    buildsOn: 'Step 11 & Step 19',
    conceptFocus: 'Confirmed Bearish Harami breakdown',
    beginnerSummary:
      'Takes the Bearish Harami from Step 11 and completes it with a confirming third red candle closing beneath the first green candle open.',
    beginnerTakeaways: [
      'Three-step proof of buyers stalling and sellers seizing momentum.',
      'Always double-check higher-timeframe trend strength before shorting.',
    ],
    proProtocol:
      'Trigger short on bar 3 close below bar 1 open with stop placed above the green mother high; aim for >= 2R toward nearest demand zone.',
    invalidationRule: 'Close back inside the upper half of bar 1 invalidates breakdown.',
    tvSymbol: 'NASDAQ:QQQ',
    tvInterval: '240',
    tvUrl: buildTradingViewChartUrl('NASDAQ:QQQ', '240'),
    patternId: 'three-inside-down',
    svgPattern: 'three-inside-down',
  },
  {
    stepNumber: 21,
    id: 'prog-21-morning-star',
    title: 'Morning Star',
    group: 'Three Bar',
    bias: 'Bullish',
    buildsOn: 'Step 19 (Three-Bar Reversals)',
    conceptFocus: 'Drop → hesitation star → forceful surge',
    beginnerSummary:
      'A classic three-candle bottom turn: strong red drop, small resting star at the low, and a bright green comeback candle reclaiming lost ground.',
    beginnerTakeaways: [
      'Tells a complete story: sellers push, pause, then buyers take control.',
      'Wait for the third green bar to finish above the midpoint of bar 1.',
    ],
    proProtocol:
      'Confirm volume contraction on the middle star followed by surge on bar 3. Use star low as structural invalidation anchor.',
    invalidationRule: 'Close beneath the middle star low cancels the bullish turn.',
    tvSymbol: 'OANDA:XAUUSD',
    tvInterval: 'D',
    tvUrl: buildTradingViewChartUrl('OANDA:XAUUSD', 'D'),
    svgPattern: 'morning-star',
  },
  {
    stepNumber: 22,
    id: 'prog-22-evening-star',
    title: 'Evening Star',
    group: 'Three Bar',
    bias: 'Bearish',
    buildsOn: 'Step 21 (Morning Star)',
    conceptFocus: 'Rally → stalling star → sharp sell-off',
    beginnerSummary:
      'The sunset twin of Morning Star at a trend peak: strong green push, tiny hesitant star, then a bold red bar dropping below bar 1’s midpoint.',
    beginnerTakeaways: [
      'Never short right after the tiny middle star—let the red bar close first.',
      'Rising volume on the red drop adds extra conviction.',
    ],
    proProtocol:
      'High-reliability exhaustion cluster at resistance. Trigger post-close on bar 3 with risk strictly capped above the middle star wick.',
    invalidationRule: 'Close above the middle star high invalidates top formation.',
    tvSymbol: 'NASDAQ:NVDA',
    tvInterval: '240',
    tvUrl: buildTradingViewChartUrl('NASDAQ:NVDA', '240'),
    patternId: 'evening-star',
    svgPattern: 'evening-star',
  },
  {
    stepNumber: 23,
    id: 'prog-23-tri-star',
    title: 'Tri-Star',
    group: 'Three Bar',
    bias: 'Indecision',
    buildsOn: 'Step 3 & Step 22 (Doji Exhaustion)',
    conceptFocus: 'Rare triple-Doji turning point',
    beginnerSummary:
      'Three consecutive Doji candles appearing after a long stretch, with the middle Doji standing apart—signaling extreme hesitation before a turn.',
    beginnerTakeaways: [
      'Rare pattern: skip flat holiday or after-hours bars with tiny volume.',
      'Wait for price to break clearly below or above the three-Doji cluster.',
    ],
    proProtocol:
      'Treat as peak equilibrium following parabolic extension; confirm breakout via session volume expansion outside the cluster boundaries.',
    invalidationRule: 'Re-entry through the opposite edge of the cluster voids directional bias.',
    tvSymbol: 'OANDA:XAUUSD',
    tvInterval: 'D',
    tvUrl: buildTradingViewChartUrl('OANDA:XAUUSD', 'D'),
    patternId: 'tri-star',
    svgPattern: 'tri-star',
  },
  {
    stepNumber: 24,
    id: 'prog-24-three-white-soldiers',
    title: 'Three White Soldiers',
    group: 'Continuation',
    bias: 'Bullish',
    buildsOn: 'Step 5 & Step 17 (Sustained Demand)',
    conceptFocus: 'Three climbing green bars with tiny upper wicks',
    beginnerSummary:
      'Three strong green candles marching upward in a row. Each opens inside the prior body and closes near its high, proving steady demand.',
    beginnerTakeaways: [
      'Shows buyers comfortably absorbing sellers across multiple sessions.',
      'Avoid chasing bar 3 if price already slammed into major resistance.',
    ],
    proProtocol:
      'Favor pullback entries toward soldier 2/3 midpoint rather than chasing stretched closes; verify minimal upper-wick supply rejection.',
    invalidationRule: 'Close below soldier 1 low invalidates upward continuation.',
    tvSymbol: 'BINANCE:BTCUSDT',
    tvInterval: 'D',
    tvUrl: buildTradingViewChartUrl('BINANCE:BTCUSDT', 'D'),
    patternId: 'three-white-soldiers',
    svgPattern: 'three-white-soldiers',
  },
  {
    stepNumber: 25,
    id: 'prog-25-three-black-crows',
    title: 'Three Black Crows',
    group: 'Continuation',
    bias: 'Bearish',
    buildsOn: 'Step 24 (Three White Soldiers)',
    conceptFocus: 'Three descending red bars with weak bounces',
    beginnerSummary:
      'Three back-to-back tall red candles stepping steadily lower. Each closes near its bottom, showing firm selling pressure.',
    beginnerTakeaways: [
      'Do not blindly try to catch a falling knife right after bar 3 closes.',
      'Wait for a real support bounce setup before thinking about buying.',
    ],
    proProtocol:
      'Signals aggressive institutional distribution breaking structure. Look for weak relief rallies into broken support to align with downside flow.',
    invalidationRule: 'Full reclaim above crow 1 opening high breaks bearish control.',
    tvSymbol: 'FX:EURUSD',
    tvInterval: '240',
    tvUrl: buildTradingViewChartUrl('FX:EURUSD', '240'),
    patternId: 'three-black-crows',
    svgPattern: 'three-black-crows',
  },
  {
    stepNumber: 26,
    id: 'prog-26-rising-three-methods',
    title: 'Rising Three Methods',
    group: 'Continuation',
    bias: 'Bullish',
    buildsOn: 'Step 24 (Uptrend Pause & Resume)',
    conceptFocus: 'Five-bar healthy pullback inside uptrend',
    beginnerSummary:
      'One strong green bar, three small drifting red rest bars held inside its range, then a big green breakout bar pushing to a fresh high.',
    beginnerTakeaways: [
      'Gentle pullbacks inside a big green bar are normal breathing room.',
      'Bar 5 closing above bar 1 high confirms the uptrend is back on track.',
    ],
    proProtocol:
      'Verify contracting volume on the three counter-trend rest candles and expanding participation on bar 5 breakout close above bar 1 high.',
    invalidationRule: 'Close beneath bar 1 low cancels continuation structure.',
    tvSymbol: 'NASDAQ:QQQ',
    tvInterval: 'D',
    tvUrl: buildTradingViewChartUrl('NASDAQ:QQQ', 'D'),
    patternId: 'rising-three-methods',
    svgPattern: 'rising-three-methods',
  },
  {
    stepNumber: 27,
    id: 'prog-27-falling-three-methods',
    title: 'Falling Three Methods',
    group: 'Continuation',
    bias: 'Bearish',
    buildsOn: 'Step 26 (Rising Three Methods)',
    conceptFocus: 'Five-bar weak bounce inside downtrend',
    beginnerSummary:
      'One steep red bar, three small weak green bounce bars trapped inside its range, then another decisive red breakdown bar continuing lower.',
    beginnerTakeaways: [
      'Do not mistake three tiny green bars for a real trend reversal.',
      'Wait for price to close clearly above bar 1 high before turning bullish.',
    ],
    proProtocol:
      'Weak corrective volume confirms lack of real accumulation. Trigger downside continuation on close below bar 1 low with stop above bar 1 high.',
    invalidationRule: 'Close above bar 1 high nullifies the bearish pause structure.',
    tvSymbol: 'FX:EURUSD',
    tvInterval: 'D',
    tvUrl: buildTradingViewChartUrl('FX:EURUSD', 'D'),
    patternId: 'falling-three-methods',
    svgPattern: 'falling-three-methods',
  },
  {
    stepNumber: 28,
    id: 'prog-28-risk-and-sip',
    title: 'Risk Sizing, 2R Discipline & SIP Compounding',
    group: 'Risk & SIP',
    bias: 'Neutral',
    buildsOn: 'Steps 1–27 (Complete Skill Loop)',
    conceptFocus: 'Protect capital first, compound steadily',
    beginnerSummary:
      'Chart patterns give context, while risk sizing protects your account. Cap risk at 1% per trade, aim for 2R targets, and balance active study with long-term SIP investing.',
    beginnerTakeaways: [
      'Risking 1% lets you survive losing streaks calmly without panic.',
      'A 2:1 reward-to-risk target lets you grow even below a 50% win rate.',
      'Automating a monthly SIP builds disciplined wealth without market timing.',
    ],
    proProtocol:
      'Enforce fixed-fractional risk sizing (0.5%–1.0% per position), log R-multiple expectancy across every trade in your private journal, and compound surplus cash flow systematically.',
    invalidationRule: 'Stop trading for the session after reaching your daily -2R drawdown cap.',
    tvSymbol: 'AMEX:VOO',
    tvInterval: 'W',
    tvUrl: buildTradingViewChartUrl('AMEX:VOO', 'W'),
    svgPreview: 'risk',
  },
];
