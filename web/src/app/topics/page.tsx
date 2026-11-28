"use client";

// 기업 주제: 기업이 낸 질문 세 가지와, 질문마다 하나씩 만든 샘플 기능으로 가는 카드
import Link from "next/link";
import { ArrowRight, Globe, Waves, Wine, type LucideIcon } from "lucide-react";
import { TopicBadge } from "@/components/TopicHeader";
import { Empty, ErrorBox, Loading } from "@/components/States";
import { getTopics } from "@/lib/api";
import type { TopicId } from "@/lib/types";
import { useAsync } from "@/hooks/useAsync";

const ICONS: Record<TopicId, LucideIcon> = { coast: Waves, global: Globe, local: Wine };

export default function TopicsPage() {
  const topics = useAsync(getTopics);

  return (
    <div className="space-y-6">
      <header className="space-y-2 pt-2">
        <h1 className="text-3xl font-extrabold">기업 주제</h1>
        <p className="text-muted">
          기업이 낸 질문 세 가지를 제주 한 바퀴의 데이터로 풀어 본 샘플입니다. 내 프로젝트의 출발점으로 삼아 보세요.
        </p>
      </header>

      {topics.loading && <Loading />}
      {topics.error && <ErrorBox message={topics.error} onRetry={topics.reload} />}
      {topics.data && topics.data.length === 0 && <Empty title="주제가 아직 없어요" />}
      {topics.data && (
        <ul className="grid gap-4 md:grid-cols-3">
          {topics.data.map((topic) => {
            const Icon = ICONS[topic.id];
            return (
              <li key={topic.id}>
                <Link
                  href={`/topics/${topic.id}`}
                  className="flex h-full flex-col gap-3 rounded-card border border-line bg-surface p-5 transition-colors hover:border-primary"
                >
                  <TopicBadge topic={topic} />
                  <p className="text-sm text-muted">{topic.question}</p>
                  <h2 className="flex items-center gap-2 text-xl font-extrabold">
                    <Icon size={22} className="shrink-0 text-primary" aria-hidden="true" />
                    {topic.title}
                  </h2>
                  <p className="text-sm">{topic.summary}</p>
                  <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-semibold text-primary">
                    샘플 보기 <ArrowRight size={16} aria-hidden="true" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
