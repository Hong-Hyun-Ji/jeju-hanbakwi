// 술 빚기 체험의 그림들: 옹기 술독 · 고소리(증류기) · 완성 병.
// 사진 없이 SVG 로 직접 그리고, 상태(차오름 · 거품 · 김 · 방울)에 따라 모습이 바뀝니다.
// 움직임은 globals.css 의 brew-* 애니메이션을 씁니다.

import { useId } from "react";

const INK = "#23201c";

type JarProps = {
  fill: number; // 0~1, 술독 안 높이
  color: string; // 안의 색
  grainColor?: string; // 곡식이 떨어지는 색
  dropping?: boolean; // 곡식이 떨어지는 중
  steam?: number; // 0~1, 김의 세기
  bubbles?: number; // 거품 개수
  sprinkles?: number; // 뿌린 누룩 횟수
  layered?: boolean; // 약주: 아래 찌꺼기 · 위 맑은 술로 나뉨
  fire?: number; // 0~1, 아래 불
};

/** 옹기 술독 */
export function Jar({ fill, color, grainColor, dropping, steam = 0, bubbles = 0, sprinkles = 0, layered, fire = 0 }: JarProps) {
  const top = 120;
  const bottom = 330;
  const level = bottom - (bottom - top - 20) * Math.min(1, Math.max(0, fill));
  return (
    <svg viewBox="0 0 320 380" className="mx-auto h-[300px] w-auto md:h-[380px]" aria-hidden>
      <defs>
        <clipPath id="jar-in">
          <path d="M100 110 Q60 140 62 220 Q64 310 110 335 L210 335 Q256 310 258 220 Q260 140 220 110 Z" />
        </clipPath>
        <linearGradient id="jar-shine" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* 김 */}
      {steam > 0 &&
        [0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M${135 + i * 25} 95 q-12 -20 0 -40 q12 -20 0 -40`}
            fill="none"
            stroke="#b8b2a8"
            strokeWidth="5"
            strokeLinecap="round"
            opacity={0.25 + steam * 0.5}
            className="brew-steam"
            style={{ animationDelay: `${i * 0.4}s` }}
          />
        ))}

      {/* 떨어지는 곡식 */}
      {dropping &&
        Array.from({ length: 14 }, (_, i) => (
          <circle
            key={i}
            cx={130 + ((i * 37) % 60)}
            cy={20}
            r={4}
            fill={grainColor}
            className="brew-fall"
            style={{ animationDelay: `${(i % 7) * 0.08}s` }}
          />
        ))}

      {/* 술독 몸통 (안쪽) */}
      <g clipPath="url(#jar-in)">
        <rect x="40" y="100" width="240" height="240" fill="#2b2622" />
        <rect x="40" y={level} width="240" height={340 - level} fill={color} className="transition-all duration-700" />
        {layered && <rect x="40" y={level + (340 - level) * 0.55} width="240" height="200" fill="#c9b78a" className="transition-all duration-700" />}
        {Array.from({ length: bubbles }, (_, i) => (
          <circle
            key={i}
            cx={85 + ((i * 53) % 150)}
            cy={330}
            r={3 + (i % 3) * 2}
            fill="#fff"
            opacity="0.55"
            className="brew-bubble"
            style={{ animationDelay: `${(i * 0.37) % 2.4}s`, ["--rise" as string]: `${level - 330}px` }}
          />
        ))}
        {Array.from({ length: sprinkles * 9 }, (_, i) => (
          <circle key={`s${i}`} cx={90 + ((i * 41) % 140)} cy={level + 6 + ((i * 17) % 18)} r="2.5" fill="#a5782f" />
        ))}
      </g>

      {/* 술독 겉모습: 짙은 갈색 옹기 + 입구 */}
      <path
        d="M100 110 Q60 140 62 220 Q64 310 110 335 L210 335 Q256 310 258 220 Q260 140 220 110 Z"
        fill="none"
        stroke="#5b3a24"
        strokeWidth="14"
        strokeLinejoin="round"
      />
      <path d="M100 110 Q60 140 62 220 Q64 310 110 335 L210 335 Q256 310 258 220 Q260 140 220 110 Z" fill="url(#jar-shine)" />
      <rect x="92" y="96" width="136" height="18" rx="6" fill="#4a2f1d" />
      <path d="M80 200 Q160 214 240 200" stroke="#7a5236" strokeWidth="3" fill="none" opacity="0.6" />

      {/* 불 */}
      {fire > 0 && (
        <g opacity={0.4 + fire * 0.6}>
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${120 + i * 26} 372 q-10 -22 0 -40 q10 22 0 40`} fill={i % 2 ? "#e98b2a" : "#d9472b"} className="brew-flame" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </g>
      )}
      <ellipse cx="160" cy="342" rx="105" ry="8" fill={INK} opacity="0.15" />
    </svg>
  );
}

/** 고소리 증류: 솥 + 고소리 + 떨어지는 방울 + 받는 잔 */
export function Gosori({ heat, fraction }: { heat: boolean; fraction: number }) {
  const cupLevel = 330 - 60 * Math.min(1, fraction);
  return (
    <svg viewBox="0 0 360 380" className="mx-auto h-[300px] w-auto md:h-[380px]" aria-hidden>
      {/* 고소리: 위 찬물 그릇(장탱이) */}
      <path d="M70 60 L190 60 L178 92 L82 92 Z" fill="#6b4a30" />
      <rect x="78" y="64" width="104" height="14" fill="#8fb4c7" opacity="0.8" />
      {/* 고소리 몸통 */}
      <path d="M85 92 L175 92 L190 190 L70 190 Z" fill="#7a5236" />
      <path d="M95 110 L165 110" stroke="#5b3a24" strokeWidth="3" />
      {/* 고소리 코(대롱) */}
      <path d="M178 140 L270 210" stroke="#5b3a24" strokeWidth="9" strokeLinecap="round" />
      {/* 솥 */}
      <path d="M55 190 L205 190 Q215 250 170 275 L90 275 Q45 250 55 190 Z" fill="#2f2a26" />
      <rect x="45" y="186" width="170" height="10" rx="4" fill="#45403b" />
      {/* 김(솥 안에서 오르는) */}
      {heat &&
        [0, 1].map((i) => (
          <path key={i} d={`M${110 + i * 40} 120 q-8 -14 0 -28`} stroke="#fff" strokeWidth="4" fill="none" opacity="0.5" className="brew-steam" style={{ animationDelay: `${i * 0.5}s` }} />
        ))}
      {/* 떨어지는 방울 */}
      {heat && [0, 1, 2].map((i) => <circle key={i} cx="272" cy="220" r="5" fill="#cfe3ec" className="brew-drop" style={{ animationDelay: `${i * 0.33}s` }} />)}
      {/* 받는 잔 */}
      <path d="M245 260 L300 260 L294 335 L251 335 Z" fill="#ffffff" fillOpacity="0.25" stroke="#e6e1d8" strokeWidth="3" />
      <clipPath id="cup-in">
        <path d="M247 262 L298 262 L292 333 L253 333 Z" />
      </clipPath>
      <rect x="240" y={cupLevel} width="70" height={340 - cupLevel} fill="#dfeef3" opacity="0.9" clipPath="url(#cup-in)" className="transition-all duration-300" />
      {/* 불 */}
      <g opacity={heat ? 1 : 0.25}>
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${85 + i * 30} 330 q-10 -24 0 -46 q10 24 0 46`} fill={i % 2 ? "#e98b2a" : "#d9472b"} className={heat ? "brew-flame" : ""} style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </g>
      <rect x="55" y="330" width="150" height="10" fill="#3d3833" />
    </svg>
  );
}

/** 완성 병: 종류에 따라 병 모양 · 색, 라벨에 이름과 도수 */
/**
 * 완성한 술 병. 나의 도감에는 병이 여러 개라 그림 안의 자르기(clipPath) 이름이 겹치지 않게 useId 로 만듭니다.
 * still: 붓는 움직임 없이 가득 찬 병 (도감 카드용)
 */
export function ResultBottle({
  name,
  abv,
  kind,
  color,
  className = "mx-auto h-[300px] w-auto md:h-[380px]",
  still = false,
}: {
  name: string;
  abv: number;
  kind: "탁주" | "약주" | "증류주";
  color: string;
  className?: string;
  still?: boolean;
}) {
  const clipId = `result-b-${useId().replace(/:/g, "")}`;
  const body =
    kind === "탁주"
      ? "M146 432 Q146 444 158 444 L242 444 Q254 444 254 432 L254 250 Q254 214 226 206 L222 150 L178 150 L174 206 Q146 214 146 250 Z"
      : kind === "약주"
        ? "M160 432 Q160 444 172 444 L228 444 Q240 444 240 432 L240 262 Q240 228 214 220 L212 118 L188 118 L186 220 Q160 228 160 262 Z"
        : "M150 432 Q150 444 162 444 L238 444 Q250 444 250 432 L250 230 L226 206 L222 128 L178 128 L174 206 L150 230 Z";
  const label = name.length > 7 ? `${name.slice(0, 7)}…` : name;
  return (
    <svg viewBox="0 0 400 480" className={className} role="img" aria-label={`${name} ${abv}%`}>
      <defs>
        <clipPath id={clipId}>
          <path d={body} />
        </clipPath>
      </defs>
      <ellipse cx="200" cy="448" rx="80" ry="9" fill={INK} opacity="0.15" />
      <path d={body} fill="#fff" fillOpacity="0.7" stroke={INK} strokeOpacity="0.4" strokeWidth="2" />
      <g clipPath={`url(#${clipId})`}>
        <rect x="130" y="250" width="140" height="200" fill={color} className={still ? undefined : "brew-pour"} />
      </g>
      <rect x="176" y="100" width="48" height="26" rx="4" fill="#1e2321" />
      <rect x="150" y="300" width="100" height="78" rx="6" fill="#fbf8f3" stroke="#a3313a" strokeWidth="1.5" />
      <text x="200" y="332" textAnchor="middle" fontFamily="Noto Serif KR, serif" fontSize="15" fill={INK}>
        {label}
      </text>
      <text x="200" y="358" textAnchor="middle" fontFamily="Noto Sans KR, sans-serif" fontSize="13" fill="#6b655c">
        {abv}%
      </text>
    </svg>
  );
}
