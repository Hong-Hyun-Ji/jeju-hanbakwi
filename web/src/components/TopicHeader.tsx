// 기업 주제 화면 세 곳의 머리: 돌아가기 링크 → 회사 · 분야 → 기업의 질문 → 학습용 표시 → 기업이 낸 조건 → 샘플 기능 이름.
// "어떤 질문을, 어떤 조건 안에서 풀려는 화면인지"를 맨 위에 두어, 학생이 자기 주제로 바꿀 때 무엇부터 정해야 하는지 보이게 합니다.
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LEARNING_NOTICE } from "@/lib/brand";
import type { Topic, TopicBrief } from "@/lib/types";

export function TopicBadge({ topic }: { topic: Pick<Topic, "company" | "field"> }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
      <span className="rounded-pill bg-secondary px-2.5 py-0.5 text-white">{topic.company}</span>
      <span className="text-secondary">{topic.field}</span>
    </span>
  );
}

/** 세 기업이 모두 요구한 "학습용" 표시. 주제 화면이라면 어디서든 같은 모양으로 보입니다. */
export function LearningNotice({ text = LEARNING_NOTICE }: { text?: string }) {
  return (
    <p role="note" className="inline-block rounded-pill bg-sand px-3 py-1 text-xs font-semibold text-muted ring-1 ring-line">
      {text}
    </p>
  );
}

// brief 는 서버를 못 불러왔을 때(화면에 적어 둔 예비 값)에는 없습니다. 그때는 조건 묶음만 빼고 그립니다.
type Props = { topic: Pick<Topic, "company" | "field" | "question"> & { brief?: TopicBrief }; title: string };

export function TopicHeader({ topic, title }: Props) {
  return (
    <header className="space-y-3">
      <Link href="/topics" className="inline-flex items-center gap-1 text-sm font-semibold text-secondary hover:underline">
        <ArrowLeft size={16} aria-hidden="true" />
        기업 주제
      </Link>
      <div className="space-y-3 rounded-card border border-line bg-surface p-4">
        <TopicBadge topic={topic} />
        <p className="text-sm text-muted">{topic.question}</p>
        <LearningNotice text={topic.brief?.notice} />
        {topic.brief && <Brief brief={topic.brief} />}
      </div>
      <h1 className="text-2xl font-extrabold md:text-3xl">{title}</h1>
    </header>
  );
}

// 기업이 낸 조건. 본문을 가리지 않게 접어 두고, 눌러서 폅니다(<details> 는 자바스크립트 없이도 접고 펴집니다).
function Brief({ brief }: { brief: TopicBrief }) {
  return (
    <details className="text-sm">
      <summary className="cursor-pointer font-semibold text-secondary">기업이 낸 조건 보기</summary>
      <div className="mt-3 space-y-4">
        <dl className="grid gap-x-4 gap-y-1.5 sm:grid-cols-[5rem_1fr]">
          <BriefRow label="범위" value={brief.scope} />
          <BriefRow label="대상" value={brief.target} />
          <BriefRow label="형식" value={brief.format} />
          <BriefRow label="제주 이야기" value={brief.story} />
        </dl>
        <BriefList title="만들 때 지킬 것" items={brief.rules} />
        <BriefList title="발표에서 보여 줄 것" items={brief.present} />
      </div>
    </details>
  );
}

function BriefRow({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="font-semibold">{label}</dt>
      <dd className="text-muted">{value}</dd>
    </>
  );
}

function BriefList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="space-y-1.5">
      <h2 className="font-semibold">{title}</h2>
      <ul className="list-disc space-y-1 pl-5 text-muted">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
