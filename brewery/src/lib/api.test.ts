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

describe("liquorsUrl 검색 · 쪽", () => {
  it("검색어는 공백을 다듬어 q 로 붙이고, 빈 검색어는 붙이지 않습니다", () => {
    expect(new URL(liquorsUrl("전체", "http://x", "  오메기 ")).searchParams.get("q")).toBe("오메기");
    expect(new URL(liquorsUrl("전체", "http://x", "   ")).searchParams.has("q")).toBe(false);
  });
  it("검색어는 서버 한도(50자)로 자르고, 이어 받을 때만 cursor 를 붙입니다 (0 도 붙임)", () => {
    const url = new URL(liquorsUrl("탁주", "http://x", "가".repeat(80), 44, 20));
    expect(url.searchParams.get("q")).toHaveLength(50);
    expect(url.searchParams.get("cursor")).toBe("44");
    expect(url.searchParams.get("size")).toBe("20");
    expect(new URL(liquorsUrl("탁주", "http://x", "", 0)).searchParams.get("cursor")).toBe("0");
    expect(new URL(liquorsUrl("탁주", "http://x")).searchParams.has("cursor")).toBe(false);
    expect(new URL(liquorsUrl("탁주", "http://x")).searchParams.has("page")).toBe(false);
  });
});

import { AdminError, adminCheck, adminDeleteLiquor, adminSaveLiquor, type LiquorInput } from "./api";

describe("관리자 호출", () => {
  afterEach(() => vi.unstubAllGlobals());
  const input = { name: "n", brewery: "b", type: "탁주", abv: 6, volume_ml: 750, ingredients: [], area: "", price: null, tasting_note: "", pairing: "", image: null, is_sample: false, source: "", source_url: null } as LiquorInput;

  it("비밀번호는 Authorization 머리글로만 보냅니다 (주소에 넣지 않음)", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await adminCheck("pw");
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).not.toContain("pw");
    expect(init.headers.Authorization).toBe("Bearer pw");
  });

  it("id 가 없으면 POST, 있으면 PUT, 지우기는 DELETE", async () => {
    const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(new Response("{}", { status: 200 })));
    vi.stubGlobal("fetch", fetchMock);
    await adminSaveLiquor("t", input);
    await adminSaveLiquor("t", input, 5);
    await adminDeleteLiquor("t", 5);
    const calls = fetchMock.mock.calls.map(([u, i]) => `${i.method} ${new URL(String(u)).pathname}`);
    expect(calls).toEqual(["POST /admin/liquors", "PUT /admin/liquors/5", "DELETE /admin/liquors/5"]);
    expect(fetchMock.mock.calls[2][1].headers["Content-Type"]).toBeUndefined(); // 본문 없으면 붙이지 않음
  });

  it("오류 번호를 AdminError.status 에 담고, 서버가 꺼져 있으면 null 입니다", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 401 })));
    await expect(adminCheck("x")).rejects.toMatchObject({ status: 401 });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fail")));
    const err = await adminCheck("x").catch((e) => e);
    expect(err).toBeInstanceOf(AdminError);
    expect(err.status).toBeNull();
  });
});
