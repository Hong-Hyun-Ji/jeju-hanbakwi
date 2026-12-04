import { describe, expect, it } from "vitest";
import { checkInput, errorKind, MAX_CHARS, MAX_MESSAGES, withQuestion, type ChatMessage } from "./chat";

describe("errorKind", () => {
  it("429 는 너무 빠름, 503 은 준비 안 됨, 나머지는 실패", () => {
    expect(errorKind(403)).toBe("consent");
    expect(errorKind(429)).toBe("busy");
    expect(errorKind(503)).toBe("notReady");
    expect(errorKind(502)).toBe("failed");
    expect(errorKind(500)).toBe("failed");
    expect(errorKind(null)).toBe("failed"); // 서버가 꺼져 있어 fetch 자체가 실패한 경우
  });
});

describe("checkInput", () => {
  it("공백만 있으면 비었다고 합니다", () => {
    expect(checkInput("   \n ")).toEqual({ ok: false, reason: "empty" });
  });
  it("앞뒤 공백을 떼서 돌려줍니다", () => {
    expect(checkInput("  고소리술이 뭐예요?  ")).toEqual({ ok: true, text: "고소리술이 뭐예요?" });
  });
  it("500자는 되고 501자는 너무 깁니다", () => {
    expect(checkInput("가".repeat(MAX_CHARS)).ok).toBe(true);
    expect(checkInput("가".repeat(MAX_CHARS + 1))).toEqual({ ok: false, reason: "tooLong" });
  });
});

describe("withQuestion", () => {
  it("이전 대화 뒤에 질문을 붙이고 원본은 건드리지 않습니다", () => {
    const history: ChatMessage[] = [{ role: "assistant", content: "안녕하세요" }];
    const next = withQuestion(history, "추천해 줘");
    expect(next).toEqual([...history, { role: "user", content: "추천해 줘" }]);
    expect(history).toHaveLength(1);
  });
  it("20개를 넘으면 오래된 것부터 버리고 마지막은 새 질문입니다", () => {
    const history: ChatMessage[] = Array.from({ length: 25 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: `m${i}` }));
    const next = withQuestion(history, "새 질문");
    expect(next).toHaveLength(MAX_MESSAGES);
    expect(next.at(-1)).toEqual({ role: "user", content: "새 질문" });
    expect(next[0].content).toBe("m6");
  });
});
