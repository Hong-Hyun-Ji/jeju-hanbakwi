"use client";

// 이 파일이 하는 일: 기업 주제 목록을 불러와 그 가운데 하나(id)를 돌려줍니다.
// 주제 화면의 머리(회사 · 질문)에 씁니다. 못 불러와도 본문은 보여야 하므로 오류는 돌려주지 않고 null 로 둡니다.
import { getTopics } from "@/lib/api";
import type { Topic, TopicId } from "@/lib/types";
import { useAsync } from "./useAsync";

export function useTopic(id: TopicId): Topic | null {
  const topics = useAsync(getTopics);
  return topics.data?.find((topic) => topic.id === id) ?? null;
}
