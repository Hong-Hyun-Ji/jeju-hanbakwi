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
