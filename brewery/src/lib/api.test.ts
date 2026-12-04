import { describe, expect, it } from "vitest";
import { liquorsUrl } from "./api";

describe("liquorsUrl", () => {
  it("전체면 종류를 붙이지 않습니다", () => {
    expect(liquorsUrl("전체", "http://x")).toBe("http://x/liquors?size=50");
  });
  it("종류를 고르면 type 을 붙입니다 (한글은 주소용 글자로 바뀜)", () => {
    const url = new URL(liquorsUrl("증류주", "http://x"));
    expect(url.pathname).toBe("/liquors");
    expect(url.searchParams.get("type")).toBe("증류주");
    expect(url.searchParams.get("size")).toBe("50");
  });
});

import { afterEach, vi } from "vitest";
import { ChatError, postChat } from "./api";
import { CONSENT_VERSION } from "./consent";

describe("postChat", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("언어와 대화를 POST /chat 으로 보내고 reply 를 돌려줍니다", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ reply: "안녕" }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(postChat([{ role: "user", content: "q" }], "en")).resolves.toBe("안녕");
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toMatch(/\/chat$/);
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({ lang: "en", consent: CONSENT_VERSION, messages: [{ role: "user", content: "q" }] }); // 동의한 방침 버전도 함께
  });

  it("오류 번호는 ChatError 의 status 로 전해집니다", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 429 })));
    await expect(postChat([{ role: "user", content: "q" }], "ko")).rejects.toMatchObject({ status: 429 });
  });

  it("서버가 꺼져 있으면 status 가 null 인 ChatError", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    const error = await postChat([{ role: "user", content: "q" }], "ko").catch((e) => e);
    expect(error).toBeInstanceOf(ChatError);
    expect(error.status).toBeNull();
  });

  it("답 글이 비어 있으면 실패로 봅니다", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 200 })));
    await expect(postChat([{ role: "user", content: "q" }], "ko")).rejects.toMatchObject({ status: 502 });
  });
});
