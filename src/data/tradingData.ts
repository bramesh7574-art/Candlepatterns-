import type { SvgPatternKind } from '../components/CandlestickSvg';

export interface RoadmapStage {
  id: string;
  order: number;
  group: 'foundations' | 'patterns' | 'sip';
  title: string;
  duration: string;
  bias?: 'Bullish' | 'Bearish' | 'Indecision';
  summary: string;
  keyLesson: string;
  image?: string;
  imageAlt?: string;
  svgPreview?: 'anatomy' | 'risk' | 'sip';
  svgPattern?: SvgPatternKind;
  steps: {
    id: string;
    title: string;
    detail: string;
  }[];
  tvSymbol: string;
  tvLabel: string;
  tvUrl: string;
  secondaryTvLabel?: string;
  secondaryTvUrl?: string;
}

export interface CandlestickPattern {
  id: string;
  name: string;
  bias: 'Bullish' | 'Bearish' | 'Indecision';
  category: 'Reversal' | 'Continuation' | 'Indecision';
  candlesCount: string;
  contextLabel: string;
  image?: string;
  imageAlt?: string;
  svgKind?: SvgPatternKind;
  summary: string;
  spotIt: string[];
  mistake: string;
  tvSymbol: string;
  tvInterval: string;
  tvUrl: string;
}

export interface TradingViewTool {
  id: string;
  name: string;
  category: 'Charts' | 'Screeners' | 'Research' | 'Practice';
  description: string;
  beginnerTip: string;
  url: string;
}

export interface ChartSymbolOption {
  symbol: string;
  label: string;
  market: string;
}

export interface StudyChannelSeed {
  id: string;
  name: string;
  topic: string;
}

export function buildTradingViewChartUrl(symbol: string, interval = 'D'): string {
  const safeSymbol = encodeURIComponent(symbol.trim());
  const safeInterval = encodeURIComponent(interval.trim());
  return `https://www.tradingview.com/chart/?symbol=${safeSymbol}&interval=${safeInterval}`;
}

export const CANDLESTICK_PATTERNS: CandlestickPattern[] = [
  {
    id: 'bullish-engulfing',
    name: 'Bullish Engulfing',
    bias: 'Bullish',
    category: 'Reversal',
    candlesCount: '2 candles',
    contextLabel: 'At support after a drop',
    image: '/src/assets/images/candle_bullish_engulfing_1798124903025.jpg',
    imageAlt: 'Bullish engulfing candlestick pattern with a large emerald candle enveloping a small red candle',
    svgKind: 'bullish-engulfing',
    summary:
      'A small red candle is immediately followed by a taller green candle whose real body completely covers the prior red body.',
    spotIt: [
      'Appears after a clear multi-bar downward move.',
      'Second candle opens at or below the previous close and closes above the previous open.',
      'Rising volume on the engulfing bar adds strong confirmation.',
    ],
    mistake: 'Buying mid-air during a steep downtrend with no nearby support zone.',
    tvSymbol: 'AMEX:SPY',
    tvInterval: 'D',
    tvUrl: buildTradingViewChartUrl('AMEX:SPY', 'D'),
  },
  {
    id: 'bearish-engulfing',
    name: 'Bearish Engulfing',
    bias: 'Bearish',
    category: 'Reversal',
    candlesCount: '2 candles',
    contextLabel: 'At resistance after rally',
    svgKind: 'bearish-engulfing',
    summary:
      'A small green pause candle is immediately swallowed by a strong red candle whose body completely covers the prior bar.',
    spotIt: [
      'Forms after a steady upward push into a prior swing high.',
      'Second candle opens near or above the prior close and finishes below the prior open.',
      'Indicates aggressive profit-taking or fresh sellers seizing momentum.',
    ],
    mistake: 'Ignoring higher-timeframe bullish momentum when shorting minor 5-minute charts.',
    tvSymbol: 'FX:EURUSD',
    tvInterval: '240',
    tvUrl: buildTradingViewChartUrl('FX:EURUSD', '240'),
  },
  {
    id: 'bullish-harami',
    name: 'Bullish Harami',
    bias: 'Bullish',
    category: 'Reversal',
    candlesCount: '2 candles',
    contextLabel: 'Bottom of downtrend',
    svgKind: 'bullish-harami',
    summary:
      'A tall red selling bar is followed by a smaller green candle whose body stays entirely tucked inside the prior red body.',
    spotIt: [
      'Signals selling momentum slowing sharply near a support zone.',
      'Small green candle stays inside the high-to-low body of the previous red candle.',
      'Look for the next candle to break above the first bar midpoint for confirmation.',
    ],
    mistake: 'Entering before a follow-up candle proves buyers actually hold control.',
    tvSymbol: 'AMEX:SPY',
    tvInterval: 'D',
    tvUrl: buildTradingViewChartUrl('AMEX:SPY', 'D'),
  },
  {
    id: 'bearish-harami',
    name: 'Bearish Harami',
    bias: 'Bearish',
    category: 'Reversal',
    candlesCount: '2 candles',
    contextLabel: 'Peak of uptrend',
    svgKind: 'bearish-harami',
    summary:
      'A strong green rally candle is followed by a smaller red candle contained completely inside the green candle body.',
    spotIt: [
      'Forms after an extended push up into overhead resistance.',
      'Smaller red candle shows buyers pausing and losing follow-through.',
      'A red close below the Harami low strengthens the reversal warning.',
    ],
    mistake: 'Selling immediately inside a strong trending market without resistance confluence.',
    tvSymbol: 'NASDAQ:AAPL',
    tvInterval: 'D',
    tvUrl: buildTradingViewChartUrl('NASDAQ:AAPL', 'D'),
  },
  {
    id: 'evening-star',
    name: 'Evening Star',
    bias: 'Bearish',
    category: 'Reversal',
    candlesCount: '3 candles',
    contextLabel: 'Top of uptrend',
    svgKind: 'evening-star',
    summary:
      'A three-bar bearish turning point: strong green bar, small gapped-up pause star candle, then a decisive red drop bar.',
    spotIt: [
      'Middle star candle reflects fading buyer conviction at a high.',
      'Third red candle closes below the midpoint of the first green bar.',
      'Volume often increases on the third red reversal bar.',
    ],
    mistake: 'Shorting right after the small middle star before the third red candle closes.',
    tvSymbol: 'NASDAQ:NVDA',
    tvInterval: '240',
    tvUrl: buildTradingViewChartUrl('NASDAQ:NVDA', '240'),
  },
  {
    id: 'hammer-reversal',
    name: 'Hammer',
    bias: 'Bullish',
    category: 'Reversal',
    candlesCount: '1 candle',
    contextLabel: 'Downward swing low',
    image: '/src/assets/images/candle_hammer_reversal_1798124902093.jpg',
    imageAlt: 'Hammer candlestick with a small green body and long lower rejection wick',
    svgKind: 'hammer',
    summary:
      'A compact body perched near the top of the range with a lower wick at least twice the length of the body.',
    spotIt: [
      'Forms after consecutive declining candles near a support area.',
      'Upper wick is short or absent; lower wick stretches sharply downward.',
      'Follow-up green candle closing above the hammer high confirms buyers took over.',
    ],
    mistake: 'Mistaking the exact same shape at the top of an uptrend for a bullish signal (that is a Hanging Man).',
    tvSymbol: 'NASDAQ:AAPL',
    tvInterval: '60',
    tvUrl: buildTradingViewChartUrl('NASDAQ:AAPL', '60'),
  },
  {
    id: 'hanging-man',
    name: 'Hanging Man',
    bias: 'Bearish',
    category: 'Reversal',
    candlesCount: '1 candle',
    contextLabel: 'Top of uptrend',
    svgKind: 'hanging-man',
    summary:
      'Shaped like a Hammer with a long lower wick and small top body, but appearing at the top of a rally as an exhaustion warning.',
    spotIt: [
      'Shows sellers suddenly tested much lower prices during the session.',
      'Only meaningful after a noticeable rising trend into resistance.',
      'Wait for the next candle to close below the Hanging Man body before acting.',
    ],
    mistake: 'Confusing it with a bullish Hammer simply because the candle shape matches.',
    tvSymbol: 'NASDAQ:QQQ',
    tvInterval: 'D',
    tvUrl: buildTradingViewChartUrl('NASDAQ:QQQ', 'D'),
  },
  {
    id: 'inverted-hammer',
    name: 'Inverted Hammer',
    bias: 'Bullish',
    category: 'Reversal',
    candlesCount: '1 candle',
    contextLabel: 'Bottom of downtrend',
    svgKind: 'inverted-hammer',
    summary:
      'A small body near the low with a long upper wick at the bottom of a downtrend, showing buyers testing higher prices.',
    spotIt: [
      'Upper wick is at least twice the height of the compact lower body.',
      'Signals early buying attempts stepping in after prolonged selling.',
      'Requires a strong green confirmation bar closing above its high.',
    ],
    mistake: 'Treating a lone Inverted Hammer as confirmed reversal without next-bar follow-through.',
    tvSymbol: 'BINANCE:ETHUSDT',
    tvInterval: '240',
    tvUrl: buildTradingViewChartUrl('BINANCE:ETHUSDT', '240'),
  },
  {
    id: 'shooting-star',
    name: 'Shooting Star',
    bias: 'Bearish',
    category: 'Reversal',
    candlesCount: '1 candle',
    contextLabel: 'At resistance after a rally',
    image: '/src/assets/images/candle_shooting_star_1798124903434.jpg',
    imageAlt: 'Shooting star candlestick with long upper wick rejecting horizontal resistance',
    svgKind: 'shooting-star',
    summary:
      'Buyers push price sharply above prior highs, only for sellers to drive it all the way back down to close near the low.',
    spotIt: [
      'Small body near the bottom of the bar with a long upper shadow (2x+ body size).',
      'Often pierces a visible resistance level before slamming back underneath.',
      'Stronger when the next candle breaks below the Shooting Star low.',
    ],
    mistake: 'Shorting without waiting for confirmation during a roaring news-driven breakout.',
    tvSymbol: 'NASDAQ:TSLA',
    tvInterval: '60',
    tvUrl: buildTradingViewChartUrl('NASDAQ:TSLA', '60'),
  },
  {
    id: 'piercing-line',
    name: 'Piercing Line',
    bias: 'Bullish',
    category: 'Reversal',
    candlesCount: '2 candles',
    contextLabel: 'Downward swing low',
    svgKind: 'piercing-line',
    summary:
      'After a long red candle, a green bar opens below the prior low and surges upward to close above the midpoint of the red body.',
    spotIt: [
      'Second candle opens weak (gap down) then recovers forcefully.',
      'Green close finishes clearly above the 50% midpoint of candle 1.',
      'Stronger when anchored against a daily support zone.',
    ],
    mistake: 'Ignoring whether the green candle actually crossed above the halfway point.',
    tvSymbol: 'AMEX:SPY',
    tvInterval: 'D',
    tvUrl: buildTradingViewChartUrl('AMEX:SPY', 'D'),
  },
  {
    id: 'dark-cloud-cover',
    name: 'Dark Cloud Cover',
    bias: 'Bearish',
    category: 'Reversal',
    candlesCount: '2 candles',
    contextLabel: 'At resistance after rally',
    svgKind: 'dark-cloud-cover',
    summary:
      'Following a strong green bar, a red candle opens above the prior high and drops firmly below the midpoint of the green body.',
    spotIt: [
      'Higher open traps late breakout buyers before sellers push lower.',
      'Red close penetrates below 50% of the prior green real body.',
      'Confirmation comes when the third bar stays below the red close.',
    ],
    mistake: 'Using this pattern during sideways choppy price action with small bodies.',
    tvSymbol: 'NASDAQ:MSFT',
    tvInterval: 'D',
    tvUrl: buildTradingViewChartUrl('NASDAQ:MSFT', 'D'),
  },
  {
    id: 'three-white-soldiers',
    name: 'Three White Soldiers',
    bias: 'Bullish',
    category: 'Continuation',
    candlesCount: '3 candles',
    contextLabel: 'Launching off support',
    svgKind: 'three-white-soldiers',
    summary:
      'Three consecutive strong green candles with steadily rising closes and tiny upper wicks, demonstrating sustained buying demand.',
    spotIt: [
      'Each soldier opens within the upper half of the previous candle body.',
      'Each closes near its session high with minimal upper wick rejection.',
      'Signals a healthy shift from consolidation or decline into upward trend.',
    ],
    mistake: 'Chasing the close of the third tall bar if it has already stretched into major resistance.',
    tvSymbol: 'BINANCE:BTCUSDT',
    tvInterval: 'D',
    tvUrl: buildTradingViewChartUrl('BINANCE:BTCUSDT', 'D'),
  },
  {
    id: 'three-black-crows',
    name: 'Three Black Crows',
    bias: 'Bearish',
    category: 'Continuation',
    candlesCount: '3 candles',
    contextLabel: 'Breaking down from peak',
    svgKind: 'three-black-crows',
    summary:
      'Three back-to-back tall red candles stepping steadily lower with short lower wicks, reflecting firm selling pressure.',
    spotIt: [
      'Each candle opens inside the prior red body and pushes lower.',
      'Closes cluster near session lows showing weak dip-buying.',
      'Stronger when paired with a break beneath a prior support swing.',
    ],
    mistake: 'Trying to blindly catch a falling knife immediately after the third crow closes.',
    tvSymbol: 'FX:EURUSD',
    tvInterval: '240',
    tvUrl: buildTradingViewChartUrl('FX:EURUSD', '240'),
  },
  {
    id: 'tweezer-top',
    name: 'Tweezer Top',
    bias: 'Bearish',
    category: 'Reversal',
    candlesCount: '2 candles',
    contextLabel: 'Double rejection at ceiling',
    svgKind: 'tweezer-top',
    summary:
      'Two consecutive candles hit nearly the exact same upper price high—first bullish, then bearish—showing firm overhead supply.',
    spotIt: [
      'Matching upper highs form a crisp flat ceiling across both bars.',
      'Second candle flips bearish and closes weak.',
      'Works best at clearly defined historical resistance levels.',
    ],
    mistake: 'Drawing tweezers inside tight midday noise where highs naturally match.',
    tvSymbol: 'OANDA:XAUUSD',
    tvInterval: '60',
    tvUrl: buildTradingViewChartUrl('OANDA:XAUUSD', '60'),
  },
  {
    id: 'tweezer-bottom',
    name: 'Tweezer Bottom',
    bias: 'Bullish',
    category: 'Reversal',
    candlesCount: '2 candles',
    contextLabel: 'Double defense at floor',
    svgKind: 'tweezer-bottom',
    summary:
      'Two consecutive bars test nearly the exact same lower low—red then green—signaling buyers defending a clear price floor.',
    spotIt: [
      'Both candles stall at virtually identical low prices.',
      'Second candle rejects lower prices and closes green.',
      'Check for rising volume on the bounce bar for stronger conviction.',
    ],
    mistake: 'Placing a stop-loss strictly on the exact low tick with zero buffer for noise.',
    tvSymbol: 'AMEX:SPY',
    tvInterval: '60',
    tvUrl: buildTradingViewChartUrl('AMEX:SPY', '60'),
  },
  {
    id: 'rising-three-methods',
    name: 'Rising Three Methods',
    bias: 'Bullish',
    category: 'Continuation',
    candlesCount: '5 candles',
    contextLabel: 'Healthy uptrend pullback',
    svgKind: 'rising-three-methods',
    summary:
      'A tall green trend candle followed by three small drifting red rest bars held inside its range, then a breakout green candle to a new high.',
    spotIt: [
      'Small counter-trend bars never close below the low of bar 1.',
      'Pullback volume usually shrinks while bar 5 expands.',
      'Fifth candle closes decisively above bar 1 high to resume the uptrend.',
    ],
    mistake: 'Panicking out of a valid uptrend during the three gentle consolidation bars.',
    tvSymbol: 'NASDAQ:QQQ',
    tvInterval: 'D',
    tvUrl: buildTradingViewChartUrl('NASDAQ:QQQ', 'D'),
  },
  {
    id: 'falling-three-methods',
    name: 'Falling Three Methods',
    bias: 'Bearish',
    category: 'Continuation',
    candlesCount: '5 candles',
    contextLabel: 'Bearish trend pause',
    svgKind: 'falling-three-methods',
    summary:
      'A steep red bar followed by three small upward bounce bars contained inside bar 1, resolved by another strong red breakdown bar.',
    spotIt: [
      'Three small green bars drift higher but stay below bar 1 high.',
      'Weak bounce volume signals lack of genuine buyer commitment.',
      'Fifth red candle breaks below bar 1 low to continue the decline.',
    ],
    mistake: 'Assuming three tiny green bars mean a full downtrend reversal.',
    tvSymbol: 'FX:EURUSD',
    tvInterval: 'D',
    tvUrl: buildTradingViewChartUrl('FX:EURUSD', 'D'),
  },
  {
    id: 'bullish-marubozu',
    name: 'Marubozu',
    bias: 'Bullish',
    category: 'Continuation',
    candlesCount: '1 candle',
    contextLabel: 'Momentum expansion',
    svgKind: 'marubozu',
    summary:
      'A full-bodied candle with little to no upper or lower wicks, showing one side dominated from opening print to final close.',
    spotIt: [
      'Open equals (or nearly equals) the session low; Close equals the session high (or vice versa for bearish).',
      'Strong conviction when launching off a base or key breakout level.',
      'The midpoint of a large Marubozu often acts as minor pullback support.',
    ],
    mistake: 'Chasing far above the close with an oversized stop-loss after an already extended run.',
    tvSymbol: 'AMEX:SPY',
    tvInterval: '60',
    tvUrl: buildTradingViewChartUrl('AMEX:SPY', '60'),
  },
  {
    id: 'doji-indecision',
    name: 'Doji',
    bias: 'Indecision',
    category: 'Indecision',
    candlesCount: '1 candle',
    contextLabel: 'Extended trend or range edge',
    image: '/src/assets/images/candle_doji_indecision_1798124903372.jpg',
    imageAlt: 'Doji cross candlestick showing equal opening and closing price after a rally',
    svgKind: 'doji',
    summary:
      'Price travels both higher and lower during the session but finishes almost exactly where it opened, signaling balance.',
    spotIt: [
      'Thin horizontal body resembling a plus sign or cross.',
      'Most meaningful after a stretched rally or sell-off into resistance/support.',
      'Acts as a pause warning rather than a standalone entry signal.',
    ],
    mistake: 'Immediately reversing your position on every Doji inside a choppy sideways range.',
    tvSymbol: 'NASDAQ:NVDA',
    tvInterval: '240',
    tvUrl: buildTradingViewChartUrl('NASDAQ:NVDA', '240'),
  },
  {
    id: 'spinning-top',
    name: 'Spinning Top',
    bias: 'Indecision',
    category: 'Indecision',
    candlesCount: '1 candle',
    contextLabel: 'Tug-of-war consolidation',
    svgKind: 'spinning-top',
    summary:
      'A small centered body flanked by nearly equal upper and lower wicks, reflecting active two-way trading without a clear winner.',
    spotIt: [
      'Both wicks extend well beyond a tiny centered body.',
      'Shows momentum cooling down after a steady swing.',
      'Wait for the next candle to break out of the Spinning Top range for direction.',
    ],
    mistake: 'Forcing directional trades while buyers and sellers remain evenly matched.',
    tvSymbol: 'NASDAQ:AAPL',
    tvInterval: '60',
    tvUrl: buildTradingViewChartUrl('NASDAQ:AAPL', '60'),
  },
  {
    id: 'three-inside-up',
    name: 'Three Inside Up',
    bias: 'Bullish',
    category: 'Reversal',
    candlesCount: '3 candles',
    contextLabel: 'Confirmed Harami reversal',
    svgKind: 'three-inside-up',
    summary:
      'A Bullish Harami plus a confirming third green candle that closes firmly above the first red candle open.',
    spotIt: [
      'Bar 1 is a large red bar in a downtrend.',
      'Bar 2 is a smaller green bar tucked inside bar 1 body.',
      'Bar 3 breaks out higher and closes above bar 1 high or open.',
    ],
    mistake: 'Skipping the third bar confirmation when the setup can still roll over.',
    tvSymbol: 'BINANCE:BTCUSDT',
    tvInterval: '240',
    tvUrl: buildTradingViewChartUrl('BINANCE:BTCUSDT', '240'),
  },
  {
    id: 'three-inside-down',
    name: 'Three Inside Down',
    bias: 'Bearish',
    category: 'Reversal',
    candlesCount: '3 candles',
    contextLabel: 'Confirmed Bearish Harami',
    svgKind: 'three-inside-down',
    summary:
      'A Bearish Harami followed by a confirming third red bar closing below the first green candle open.',
    spotIt: [
      'Bar 1 is a strong green candle after a rally.',
      'Bar 2 is a small red pause candle inside bar 1 body.',
      'Bar 3 confirms downside control by closing beneath bar 1 open.',
    ],
    mistake: 'Ignoring broader higher-timeframe uptrend strength before shorting.',
    tvSymbol: 'NASDAQ:QQQ',
    tvInterval: '240',
    tvUrl: buildTradingViewChartUrl('NASDAQ:QQQ', '240'),
  },
  {
    id: 'tri-star',
    name: 'Tri-Star',
    bias: 'Indecision',
    category: 'Reversal',
    candlesCount: '3 candles',
    contextLabel: 'Rare trend exhaustion turn',
    svgKind: 'tri-star',
    summary:
      'Three consecutive Doji candles appearing after an extended move, with the middle Doji standing apart to signal extreme hesitation.',
    spotIt: [
      'Three tiny cross-shaped Doji bodies print back to back.',
      'Middle Doji marks peak indecision between bulls and bears.',
      'Watch the break below (or above) the cluster for the new direction.',
    ],
    mistake: 'Treating low-volume holiday or after-hours flat bars as a true Tri-Star.',
    tvSymbol: 'OANDA:XAUUSD',
    tvInterval: 'D',
    tvUrl: buildTradingViewChartUrl('OANDA:XAUUSD', 'D'),
  },
];

const FOUNDATION_STAGES: RoadmapStage[] = [
  {
    id: 'foundations',
    order: 1,
    group: 'foundations',
    title: 'Market Basics & Order Types',
    duration: 'Day 1–2',
    summary:
      'Understand how buyers and sellers meet, why prices move, and how to place orders without unexpected fills.',
    keyLesson:
      'Always learn limit orders and stop-loss orders in a paper account before placing a live trade.',
    svgPreview: 'anatomy',
    steps: [
      {
        id: 's1-markets',
        title: 'Pick one liquid market to start',
        detail: 'Begin with high-volume ETFs like SPY or major pairs like EUR/USD where spreads stay tight.',
      },
      {
        id: 's1-orders',
        title: 'Learn Market vs. Limit orders',
        detail: 'Market fills immediately at best available price. Limit sets the maximum you pay or minimum you accept.',
      },
      {
        id: 's1-stoploss',
        title: 'Attach a stop-loss from day one',
        detail: 'Decide the exact exit price where your trade idea is wrong before clicking buy or sell.',
      },
    ],
    tvSymbol: 'AMEX:SPY',
    tvLabel: 'Open SPY Live Chart',
    tvUrl: buildTradingViewChartUrl('AMEX:SPY', 'D'),
  },
  {
    id: 'candlesticks',
    order: 2,
    group: 'foundations',
    title: 'Reading Candlestick Anatomy',
    duration: 'Day 3–5',
    summary:
      'Every candlestick tells a tug-of-war story between buyers and sellers over a single time window.',
    keyLesson:
      'A long lower wick near support shows buyers absorbing selling pressure and rejecting lower prices.',
    image: '/src/assets/images/candle_hammer_reversal_1798124902093.jpg',
    imageAlt: 'Hammer candlestick reversal pattern resting on a horizontal support line',
    svgPattern: 'hammer',
    steps: [
      {
        id: 's2-ohlc',
        title: 'Identify Open, High, Low, and Close',
        detail: 'The body connects Open and Close. Thin wicks show the highest and lowest prices reached.',
      },
      {
        id: 's2-colors',
        title: 'Compare close relative to open',
        detail: 'Green (bullish) candles closed higher than they opened. Red (bearish) candles closed lower.',
      },
      {
        id: 's2-context',
        title: 'Read wicks at key price levels',
        detail: 'Wicks in the middle of nowhere are noise. Long wicks at prior highs or lows signal rejection.',
      },
    ],
    tvSymbol: 'NASDAQ:AAPL',
    tvLabel: 'Practice on AAPL (1H)',
    tvUrl: buildTradingViewChartUrl('NASDAQ:AAPL', '60'),
  },
  {
    id: 'structure',
    order: 3,
    group: 'foundations',
    title: 'Support, Resistance & Trends',
    duration: 'Day 6–9',
    summary:
      'Map horizontal zones where price repeatedly pauses or reverses, and follow the dominant trend.',
    keyLesson:
      'Support and resistance behave like zones, not laser-thin lines. Let price confirm a break with a full close.',
    image: '/src/assets/images/candle_breakout_trend_1798124903974.jpg',
    imageAlt: 'Price structure breaking out cleanly above horizontal resistance on rising volume',
    svgPattern: 'breakout-trend',
    steps: [
      {
        id: 's3-trend',
        title: 'Label higher highs and higher lows',
        detail: 'Uptrends make rising swings. Downtrends make falling swings. Ranges bounce sideways.',
      },
      {
        id: 's3-zones',
        title: 'Mark two clear horizontal zones',
        detail: 'Highlight the nearest floor (support) below price and ceiling (resistance) above price.',
      },
      {
        id: 's3-retest',
        title: 'Wait for a breakout close and volume',
        detail: 'Avoid chasing mid-candle spikes. Check whether volume expands as price clears resistance.',
      },
    ],
    tvSymbol: 'BINANCE:BTCUSDT',
    tvLabel: 'Map BTCUSDT Structure (4H)',
    tvUrl: buildTradingViewChartUrl('BINANCE:BTCUSDT', '240'),
  },
  {
    id: 'reversals',
    order: 4,
    group: 'foundations',
    title: 'Spotting High-Context Reversals',
    duration: 'Day 10–13',
    summary:
      'Combine multi-candle reversal patterns with established trend zones instead of trading shapes alone.',
    keyLesson:
      'Wait for the candle to close completely before acting—half-formed patterns frequently vanish before close.',
    image: '/src/assets/images/candle_bullish_engulfing_1798124903025.jpg',
    imageAlt: 'Bullish engulfing pattern forming at the base of a short downtrend with rising volume',
    svgPattern: 'bullish-engulfing',
    steps: [
      {
        id: 's4-engulf',
        title: 'Spot Bullish & Bearish Engulfing',
        detail: 'Look for a decisive second candle body that fully wraps the prior candle body at a key level.',
      },
      {
        id: 's4-stars',
        title: 'Recognize Morning & Shooting Stars',
        detail: 'Multi-candle exhaustion often slows into a small star or long upper rejection wick first.',
      },
      {
        id: 's4-confirm',
        title: 'Check the next bar for follow-through',
        detail: 'Confirmation reduces false reversals by proving the opposing side actually holds control.',
      },
    ],
    tvSymbol: 'FX:EURUSD',
    tvLabel: 'Review EURUSD (4H)',
    tvUrl: buildTradingViewChartUrl('FX:EURUSD', '240'),
  },
  {
    id: 'risk',
    order: 5,
    group: 'foundations',
    title: 'Risk Management & Position Sizing',
    duration: 'Day 14–17',
    summary:
      'Protect your learning capital using a fixed percentage risk rule and clear reward-to-risk ratios.',
    keyLesson:
      'Risking 1% per trade means even 5 consecutive losses leave 95% of your account intact to recover calmly.',
    svgPreview: 'risk',
    steps: [
      {
        id: 's5-onepct',
        title: 'Cap risk at 1% per trade',
        detail: 'Never size up out of frustration. Use the position size calculator in Tools before entering.',
      },
      {
        id: 's5-rr',
        title: 'Aim for at least 2:1 reward to risk',
        detail: 'A 2R target lets you stay profitable even when fewer than half of your setups work out.',
      },
      {
        id: 's5-maxloss',
        title: 'Set a daily stop limit',
        detail: 'Step away from charts after two stopped-out trades in a day to avoid emotional decisions.',
      },
    ],
    tvSymbol: 'NASDAQ:QQQ',
    tvLabel: 'Open QQQ Practice Chart',
    tvUrl: buildTradingViewChartUrl('NASDAQ:QQQ', 'D'),
  },
  {
    id: 'journal',
    order: 6,
    group: 'foundations',
    title: 'Paper Trading & Chart Review',
    duration: 'Day 18–30',
    summary:
      'Log 20 simulated setups with screenshots, share anonymized charts in study rooms, and refine your checklist.',
    keyLesson:
      'Consistency comes from reviewing your own setups weekly, not jumping between new indicators every day.',
    image: '/src/assets/images/candle_morning_star_1798124903867.jpg',
    imageAlt: 'Morning star three-candle bullish reversal formation',
    svgPattern: 'morning-star',
    steps: [
      {
        id: 's6-paper',
        title: 'Execute 20 paper trades first',
        detail: 'Record entry reason, stop-loss, target, and timeframe inside TradingView Paper Trading.',
      },
      {
        id: 's6-share',
        title: 'Post chart photos for peer feedback',
        detail: 'Use the private Chat tab to share chart screenshots anonymously for second opinions.',
      },
      {
        id: 's6-audit',
        title: 'Audit mistakes every weekend',
        detail: 'Separate rule-following losses (acceptable) from impulsive rule-breaking trades (fixable).',
      },
    ],
    tvSymbol: 'OANDA:XAUUSD',
    tvLabel: 'Open Gold (XAUUSD) Daily',
    tvUrl: buildTradingViewChartUrl('OANDA:XAUUSD', 'D'),
  },
];

// The exact requested pattern roadmap sections (in user order)
const PATTERN_ROADMAP_IDS = [
  'bullish-harami',
  'bearish-harami',
  'evening-star',
  'hammer-reversal',
  'hanging-man',
  'inverted-hammer',
  'shooting-star',
  'piercing-line',
  'dark-cloud-cover',
  'three-white-soldiers',
  'three-black-crows',
  'tweezer-top',
  'tweezer-bottom',
  'rising-three-methods',
  'falling-three-methods',
  'bullish-marubozu',
  'doji-indecision',
  'spinning-top',
  'three-inside-up',
  'three-inside-down',
  'tri-star',
];

const PATTERN_ROADMAP_STAGES: RoadmapStage[] = PATTERN_ROADMAP_IDS.map((pid, idx) => {
  const p = CANDLESTICK_PATTERNS.find((item) => item.id === pid)!;
  return {
    id: `pat-${p.id}`,
    order: 7 + idx,
    group: 'patterns',
    title: p.name,
    duration: `${p.category} · ${p.candlesCount}`,
    bias: p.bias,
    summary: p.summary,
    keyLesson: `Avoid this mistake: ${p.mistake}`,
    image: p.image,
    imageAlt: p.imageAlt,
    svgPattern: p.svgKind,
    steps: [
      {
        id: `p-${p.id}-spot`,
        title: `Identify ${p.name} structure`,
        detail: p.spotIt[0],
      },
      {
        id: `p-${p.id}-confirm`,
        title: 'Verify context & confirmation',
        detail: p.spotIt[1] || p.contextLabel,
      },
      {
        id: `p-${p.id}-chart`,
        title: `Practice spotting on ${p.tvSymbol}`,
        detail: p.spotIt[2] || `Look for ${p.name} around key support and resistance on higher timeframes.`,
      },
    ],
    tvSymbol: p.tvSymbol,
    tvLabel: `Practice ${p.tvSymbol}`,
    tvUrl: p.tvUrl,
  };
});

export const SIP_ROADMAP_STAGE: RoadmapStage = {
  id: 'how-to-start-sip',
  order: 7 + PATTERN_ROADMAP_STAGES.length,
  group: 'sip',
  title: 'How to Start an SIP (Systematic Investment Plan)',
  duration: 'Long-Term Wealth Guide',
  summary:
    'Alongside active chart reading, an SIP lets you automatically invest a fixed amount every month into diversified index or mutual funds—building disciplined wealth without timing the market.',
  keyLesson:
    'Consistency beats prediction: investing a fixed sum on the same date every month averages out highs and lows automatically (rupee/dollar-cost averaging).',
  svgPreview: 'sip',
  steps: [
    {
      id: 'sip-goal',
      title: '1. Define your goal & time horizon',
      detail: 'Set a clear purpose (emergency buffer, home deposit, retirement) and commit to staying invested for 5+ years so compounding works in your favor.',
    },
    {
      id: 'sip-amount',
      title: '2. Choose a comfortable monthly amount',
      detail: 'Start small with an amount you can invest every single month without dipping into rent or emergency savings—you can always step it up later.',
    },
    {
      id: 'sip-fund',
      title: '3. Pick a low-cost diversified fund or ETF',
      detail: 'Beginners typically start with broad index funds (such as Nifty 50 / Sensex index funds in India or S&P 500 ETFs like VOO/SPY globally) with low expense ratios.',
    },
    {
      id: 'sip-automate',
      title: '4. Complete KYC & automate monthly auto-debit',
      detail: 'Open an account with a regulated broker or direct fund platform, choose a monthly date shortly after payday, and enable automatic mandate payments.',
    },
    {
      id: 'sip-review',
      title: '5. Stay invested & review once a year',
      detail: 'Avoid pausing your SIP during temporary red markets—dips let the same monthly amount buy more units at lower prices. Rebalance and step up yearly.',
    },
  ],
  tvSymbol: 'AMEX:VOO',
  tvLabel: 'View S&P 500 ETF (VOO)',
  tvUrl: buildTradingViewChartUrl('AMEX:VOO', 'W'),
  secondaryTvLabel: 'View Nifty Bees ETF',
  secondaryTvUrl: buildTradingViewChartUrl('NSE:NIFTYBEES', 'W'),
};

export const ROADMAP_STAGES: RoadmapStage[] = [
  ...FOUNDATION_STAGES,
  ...PATTERN_ROADMAP_STAGES,
  SIP_ROADMAP_STAGE,
];

export const TRADINGVIEW_SYMBOLS: ChartSymbolOption[] = [
  { symbol: 'AMEX:SPY', label: 'SPY', market: 'S&P 500 ETF' },
  { symbol: 'NASDAQ:QQQ', label: 'QQQ', market: 'Nasdaq 100 ETF' },
  { symbol: 'NASDAQ:AAPL', label: 'AAPL', market: 'Apple' },
  { symbol: 'NASDAQ:NVDA', label: 'NVDA', market: 'NVIDIA' },
  { symbol: 'BINANCE:BTCUSDT', label: 'BTCUSDT', market: 'Bitcoin' },
  { symbol: 'BINANCE:ETHUSDT', label: 'ETHUSDT', market: 'Ethereum' },
  { symbol: 'FX:EURUSD', label: 'EUR/USD', market: 'Major Forex' },
  { symbol: 'OANDA:XAUUSD', label: 'XAU/USD', market: 'Spot Gold' },
];

export const TIMEFRAME_OPTIONS = [
  { value: '15', label: '15m' },
  { value: '60', label: '1H' },
  { value: '240', label: '4H' },
  { value: 'D', label: '1D' },
  { value: 'W', label: '1W' },
];

export const TRADINGVIEW_TOOLS: TradingViewTool[] = [
  {
    id: 'tv-supercharts',
    name: 'Supercharts',
    category: 'Charts',
    description:
      'Full interactive charting workspace with drawing tools, support/resistance rays, and candlesticks.',
    beginnerTip: 'Keep your chart clean: price action, volume, and two horizontal zones are enough to start.',
    url: 'https://www.tradingview.com/chart/',
  },
  {
    id: 'tv-paper',
    name: 'Paper Trading Simulator',
    category: 'Practice',
    description:
      'Practice buying, selling, and setting stop-losses with zero real capital at risk.',
    beginnerTip: 'Run at least 20 simulated trades and log the outcome before considering real funds.',
    url: 'https://www.tradingview.com/paper-trading/',
  },
  {
    id: 'tv-stock-screener',
    name: 'Stock Screener',
    category: 'Screeners',
    description:
      'Filter liquid equities by average volume, sector, volatility, and price range in seconds.',
    beginnerTip: 'Filter for high relative volume to avoid thin, erratic stocks with wide spreads.',
    url: 'https://www.tradingview.com/screener/',
  },
  {
    id: 'tv-crypto-screener',
    name: 'Crypto Screener',
    category: 'Screeners',
    description:
      'Compare major digital asset pairs by market cap, 24h momentum, and oscillator readings.',
    beginnerTip: 'Stick to top market-cap pairs while practicing candlestick structure.',
    url: 'https://www.tradingview.com/crypto-screener/',
  },
  {
    id: 'tv-calendar',
    name: 'Economic Calendar',
    category: 'Research',
    description:
      'Track upcoming central bank rate decisions, inflation prints, and employment reports.',
    beginnerTip: 'Check high-impact events each morning so sudden volatility spikes never surprise you.',
    url: 'https://www.tradingview.com/economic-calendar/',
  },
  {
    id: 'tv-heatmap',
    name: 'Market Heatmap',
    category: 'Research',
    description:
      'Visual snapshot of which sectors and mega-cap stocks are driving broad market strength.',
    beginnerTip: 'Confirm whether your stock idea moves with its sector rather than fighting it.',
    url: 'https://www.tradingview.com/heatmap/stock/',
  },
];

export const DEFAULT_STUDY_CHANNELS: StudyChannelSeed[] = [
  {
    id: 'beginners-lounge',
    name: 'Beginners Lounge',
    topic: 'Daily questions on order types, candlestick basics, and step-by-step progress.',
  },
  {
    id: 'chart-reviews',
    name: 'Chart Reviews',
    topic: 'Share screenshot photos and short walkthrough videos for peer feedback.',
  },
  {
    id: 'risk-journal',
    name: 'Risk & Journal',
    topic: 'Post position sizing checks, paper-trade recaps, and lessons learned.',
  },
];
