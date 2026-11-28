// 기업 주제 화면 세 곳의 머리: 돌아가기 링크 → 회사 · 분야 → 기업의 질문 → 샘플 기능 이름.
// "어떤 질문을 풀려는 화면인지"를 맨 위에 두어, 학생이 자기 주제로 바꿀 때 무엇부터 정해야 하는지 보이게 합니다.
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Topic } from "@/lib/types";

export function TopicBadge({ topic }: { topic: Pick<Topic, "company" | "field"> }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
      <span className="rounded-pill bg-secondary px-2.5 py-0.5 text-white">{topic.company}</span>
      <span className="text-secondary">{topic.field}</span>
    </span>
  );
}

type Props = { topic: Pick<Topic, "company" | "field" | "question">; title: string };

export function TopicHeader({ topic, title }: Props) {
  return (
    <header className="space-y-3">
      <Link href="/topics" className="inline-flex items-center gap-1 text-sm font-semibold text-secondary hover:underline">
        <ArrowLeft size={16} aria-hidden="true" />
        기업 주제
      </Link>
      <div className="space-y-2 rounded-card border border-line bg-surface p-4">
        <TopicBadge topic={topic} />
        <p className="text-sm text-muted">{topic.question}</p>
      </div>
      <h1 className="text-2xl font-extrabold md:text-3xl">{title}</h1>
    </header>
  );
}
