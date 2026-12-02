import { describe, expect, it } from "vitest";
import { cursorMode, cursorTransform, GOSORI_TIP, INTERACTIVE_SELECTOR, TEXT_FIELD_SELECTOR, wantsCustomCursor } from "./cursor";

describe("cursorTransform", () => {
  it("대롱 끝이 마우스 위치에 오도록 그림을 옮깁니다", () => {
    expect(cursorTransform(100, 200)).toBe(`translate3d(${100 - GOSORI_TIP.x}px, ${200 - GOSORI_TIP.y}px, 0)`);
  });
  it("화면 왼쪽 위 끝에서도 대롱 끝이 (0, 0) 에 옵니다", () => {
    expect(cursorTransform(0, 0)).toBe(`translate3d(${-GOSORI_TIP.x}px, ${-GOSORI_TIP.y}px, 0)`);
  });
});

describe("wantsCustomCursor", () => {
  it("마우스가 있는 컴퓨터에서만 바꿉니다", () => {
    expect(wantsCustomCursor(true, true)).toBe(true);
  });
  it("휴대폰 터치(정밀하지 않고 올려 둘 수 없음)는 그대로 둡니다", () => {
    expect(wantsCustomCursor(false, false)).toBe(false);
    expect(wantsCustomCursor(true, false)).toBe(false);
  });
});

/** closest(선택자) 에 맞는 것만 찾아 주는 가짜 요소 */
const fake = (matches: string[]) => ({ closest: (s: string) => (matches.includes(s) ? {} : null) });

describe("cursorMode", () => {
  it("글자 칸 위에서는 글자 커서", () => {
    expect(cursorMode(fake([TEXT_FIELD_SELECTOR]))).toBe("text");
  });
  it("링크 · 버튼 위에서는 '누를 수 있음'", () => {
    expect(cursorMode(fake([INTERACTIVE_SELECTOR]))).toBe("interactive");
  });
  it("label 안의 글자 칸처럼 둘 다 맞으면 글자 칸이 먼저", () => {
    expect(cursorMode(fake([TEXT_FIELD_SELECTOR, INTERACTIVE_SELECTOR]))).toBe("text");
  });
  it("그 밖 · 대상 없음은 보통", () => {
    expect(cursorMode(fake([]))).toBe("normal");
    expect(cursorMode(null)).toBe("normal");
  });
});
