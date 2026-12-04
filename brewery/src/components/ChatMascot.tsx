// 안내 챗봇 "아라": 헤드셋을 낀, 눈 · 코 · 입이 달린 양조 항아리 캐릭터. (그림만 담당)
// 색은 globals.css 의 토큰(--color-red 등)을 따르고, talking 이면 입이 오물거립니다.
export function ChatMascot({ size = 56, talking = false, label }: { size?: number; talking?: boolean; label?: string }) {
  return (
    <svg
      viewBox="0 0 120 130"
      width={size}
      height={(size * 130) / 120}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {/* 그림자 */}
      <ellipse cx="60" cy="123" rx="34" ry="5" fill="#000" opacity="0.12" />
      {/* 항아리 몸통과 입구 */}
      <path d="M38 30h44v8c0 4 12 10 12 30 0 32-14 50-34 50S26 100 26 68c0-20 12-26 12-30z" fill="#8a4b2d" />
      <path d="M38 30h44v8c0 4 12 10 12 30 0 32-14 50-34 50S26 100 26 68c0-20 12-26 12-30z" fill="none" stroke="#5e3019" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="34" y="22" width="52" height="12" rx="4" fill="#a45d38" stroke="#5e3019" strokeWidth="2.5" />
      {/* 옹기의 윤기 */}
      <path d="M36 62c0-9 5-14 8-17" stroke="#c98a5e" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.7" />
      {/* 헤드셋: 머리띠 · 두 귀 · 마이크 */}
      <path d="M26 66c-2-26 10-42 34-42s36 16 34 42" fill="none" stroke="#1d1d1d" strokeWidth="5" strokeLinecap="round" />
      <rect x="18" y="62" width="14" height="22" rx="6" fill="#1d1d1d" />
      <rect x="88" y="62" width="14" height="22" rx="6" fill="#1d1d1d" />
      <rect x="21" y="66" width="6" height="14" rx="3" fill="#b3262d" />
      <rect x="93" y="66" width="6" height="14" rx="3" fill="#b3262d" />
      <path d="M95 84c0 14-8 20-24 22" fill="none" stroke="#1d1d1d" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="68" cy="106" r="5" fill="#1d1d1d" />
      {/* 눈 · 볼 · 코 · 입 */}
      <circle cx="48" cy="66" r="6.5" fill="#fff" />
      <circle cx="72" cy="66" r="6.5" fill="#fff" />
      <circle cx="49.5" cy="67" r="3.4" fill="#1d1d1d" />
      <circle cx="73.5" cy="67" r="3.4" fill="#1d1d1d" />
      <circle cx="51" cy="65.5" r="1.1" fill="#fff" />
      <circle cx="75" cy="65.5" r="1.1" fill="#fff" />
      <circle cx="40" cy="80" r="5" fill="#e8806f" opacity="0.55" />
      <circle cx="80" cy="80" r="5" fill="#e8806f" opacity="0.55" />
      <ellipse cx="60" cy="76" rx="3" ry="2.3" fill="#5e3019" />
      <path
        d={talking ? "M52 86q8 9 16 0q-8 2-16 0z" : "M52 85q8 8 16 0"}
        fill={talking ? "#7a1f25" : "none"}
        stroke="#3b1d0e"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {talking && <animate attributeName="d" dur="0.5s" repeatCount="indefinite" values="M52 86q8 9 16 0q-8 2-16 0z;M52 85q8 14 16 0q-8 4-16 0z;M52 86q8 9 16 0q-8 2-16 0z" />}
      </path>
    </svg>
  );
}
