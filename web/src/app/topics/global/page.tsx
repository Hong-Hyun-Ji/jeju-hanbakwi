"use client";

// 함께공(외국인) 샘플 — Discover Jeju
// 한국 여행을 준비하는 외국인에게 그 사람의 말로 제주를 소개하고, 세 가지 질문으로 취향에 맞는 곳을 골라 줍니다.
// 이 화면의 글자는 서버가 고른 말(lang)로 보내 준 것을 그대로 씁니다. 화면에 우리말을 직접 적지 않습니다.
import Link from "next/link";
import { useCallback, useState } from "react";
import { SpotImage } from "@/components/SpotImage";
import { ErrorBox, Loading } from "@/components/States";
import { TopicHeader } from "@/components/TopicHeader";
import { btnOutline, card, chip } from "@/components/ui";
import { getGlobalGuide } from "@/lib/api";
import { buildQuery } from "@/lib/format";
import { quizResult } from "@/lib/topics";
import type { GlobalGuide, GuidePick } from "@/lib/types";
import { useAsync } from "@/hooks/useAsync";
import { useTopic } from "@/hooks/useTopic";

const FALLBACK = {
  company: "함께공",
  field: "외국인",
  question: "한국 여행을 준비하는 외국인이 제주도에 가 보고 싶게 하려면?",
};
// 서버에 묻기 전에도 단추를 그릴 수 있게 둔 목록. 서버가 준 langs 가 오면 그것을 씁니다.
const LANGS = [
  { code: "en", label: "English" },
  { code: "ja", label: "日本語" },
  { code: "zh", label: "中文" },
];

export default function GlobalPage() {
  const topic = useTopic("global");
  const [lang, setLang] = useState("en");
  const load = useCallback(() => getGlobalGuide(lang), [lang]);
  const guide = useAsync(load);

  return (
    <div className="space-y-6">
      <TopicHeader topic={topic ?? FALLBACK} title={topic?.title ?? "Discover Jeju"} />
      <div className="flex flex-wrap gap-2" role="group" aria-label="Language">
        {(guide.data?.langs ?? LANGS).map((item) => (
          <button
            key={item.code}
            type="button"
            lang={item.code}
            aria-pressed={lang === item.code}
            onClick={() => setLang(item.code)}
            className={chip(lang === item.code)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {guide.loading && <Loading text="Loading..." />}
      {guide.error && <ErrorBox message={guide.error} onRetry={guide.reload} />}
      {/* key: 말을 바꾸면 퀴즈에서 고른 답도 처음으로 돌립니다 */}
      {guide.data && <Guide key={guide.data.lang} guide={guide.data} />}
    </div>
  );
}

function Guide({ guide }: { guide: GlobalGuide }) {
  const { labels } = guide;
  return (
    // lang: 브라우저와 화면 읽기 프로그램에게 "여기부터는 이 말"이라고 알려 줍니다(글꼴 · 읽는 소리가 달라집니다)
    <div lang={guide.lang} className="space-y-8">
      <section className="space-y-3 rounded-card bg-secondary p-6 text-white md:p-10">
        <h2 className="text-2xl font-extrabold md:text-4xl">{guide.hero.title}</h2>
        <p className="max-w-2xl text-white/90">{guide.hero.body}</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">{labels.why}</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {guide.reasons.map((reason) => (
            <li key={reason.title} className={`${card} space-y-1 p-4`}>
              <h3 className="font-bold">{reason.title}</h3>
              <p className="text-sm text-muted">{reason.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <Quiz guide={guide} />

      <section className="space-y-3">
        <h2 className="text-lg font-bold">{labels.picks}</h2>
        <PickGrid picks={guide.picks} detail={labels.detail} />
        <p className="text-xs text-muted">{labels.korean_note}</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">{labels.tips}</h2>
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {guide.tips.map((tip) => (
            <div key={tip.title} className={`${card} space-y-1 p-4`}>
              <dt className="font-bold">{tip.title}</dt>
              <dd className="text-sm text-muted">{tip.body}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}

// 질문마다 하나씩 고르면, 가장 많이 고른 테마와 그 테마의 곳을 보여 줍니다.
function Quiz({ guide }: { guide: GlobalGuide }) {
  const { labels, quiz } = guide;
  const [answers, setAnswers] = useState<(string | undefined)[]>([]);
  const done = quiz.every((_, i) => answers[i]);
  const theme = done ? quizResult(answers) : null;

  const choose = (questionIndex: number, value: string) =>
    setAnswers((old) => {
      const next = [...old];
      next[questionIndex] = value;
      return next;
    });

  return (
    <section className="space-y-4 rounded-card bg-primary/10 p-5">
      <div className="space-y-1">
        <h2 className="text-lg font-bold">{labels.quiz}</h2>
        <p className="text-sm text-muted">{labels.quiz_hint}</p>
      </div>
      {quiz.map((question, i) => (
        <fieldset key={question.id} className="space-y-2">
          <legend className="font-semibold">
            {i + 1}. {question.text}
          </legend>
          <div className="flex flex-wrap gap-2">
            {question.options.map((option) => (
              <button
                key={option.label}
                type="button"
                aria-pressed={answers[i] === option.theme}
                onClick={() => choose(i, option.theme)}
                className={chip(answers[i] === option.theme)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      {theme && (
        <div role="status" className="space-y-3 rounded-card bg-surface p-4">
          <p className="text-sm text-muted">{labels.result}</p>
          <p className="text-2xl font-extrabold text-primary">{guide.themes[theme] ?? theme}</p>
          <PickGrid picks={guide.picks.filter((pick) => pick.theme === theme)} detail={labels.detail} />
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => setAnswers([])} className={btnOutline}>
              {labels.retry}
            </button>
            <Link href={`/explore${buildQuery({ theme })}`} className="text-sm font-semibold text-secondary hover:underline">
              {labels.more}
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}

function PickGrid({ picks, detail }: { picks: GuidePick[]; detail: string }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
      {picks.map((pick) => (
        <li key={pick.name} className="overflow-hidden rounded-card border border-line bg-surface">
          <SpotImage
            imageUrl={pick.spot?.image_url ?? null}
            title={pick.name}
            tags={pick.spot?.theme_tags ?? [pick.theme]}
            className="aspect-4/3 w-full"
          />
          <div className="space-y-1.5 p-3">
            <h3 className="text-sm font-bold">{pick.name}</h3>
            <p className="text-xs text-muted">{pick.blurb}</p>
            {/* DB 에서 짝을 찾지 못한 곳은 갈 상세 화면이 없으니 링크를 그리지 않습니다 */}
            {pick.spot && (
              <Link href={`/spots/${pick.spot.id}`} className="text-xs font-semibold text-secondary hover:underline">
                {detail}
              </Link>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
