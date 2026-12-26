export const APP_ICON_ASSET = '/src/assets/images/app_icon_fullbleed_1798212078137.jpg';

export function AppLogoMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <img
      src={APP_ICON_ASSET}
      alt="CandlePath icon"
      referrerPolicy="no-referrer"
      className={`${className} shrink-0 rounded-lg object-cover border border-[#0B1120]/10`}
    />
  );
}

export function AppLogoVector({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={`${className} shrink-0 rounded-lg shadow-xs`}
    >
      <rect width="40" height="40" rx="10" fill="#0B1120" />
      <path
        d="M8.5 27.5L15 18.5L21 24L30.5 11.5"
        stroke="url(#candlepath-flow)"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25.2 11.5H30.8V17.1"
        stroke="#14B8A6"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="8.5" cy="27.5" r="2.2" fill="#FFFFFF" />
      <defs>
        <linearGradient
          id="candlepath-flow"
          x1="8.5"
          y1="27.5"
          x2="30.5"
          y2="11.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#CCFBF1" />
          <stop offset="100%" stopColor="#14B8A6" />
        </linearGradient>
      </defs>
    </svg>
  );
}
