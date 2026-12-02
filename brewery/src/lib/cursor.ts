// 고소리 모양 마우스 커서의 계산. 화면(DOM) 없이 테스트하려고 컴포넌트(GosoriCursor)에서 뺐습니다.

/** 커서 그림의 크기(px). 그림은 36×36 좌표로 그립니다. */
export const GOSORI_SIZE = 36;

/**
 * 그림 안에서 "누르는 점". 보통 커서는 화살표 끝이지만, 여기서는 고소리 코(대롱) 끝으로 둡니다.
 * 클릭하면 고소리가 기울어 바로 그 자리에 술 한 방울을 따르게 하려는 것입니다.
 */
export const GOSORI_TIP = { x: 3, y: 31 } as const;

/** 마우스 위치(x, y)에 대롱 끝이 오도록 그림을 옮기는 CSS transform */
export function cursorTransform(x: number, y: number): string {
  return `translate3d(${x - GOSORI_TIP.x}px, ${y - GOSORI_TIP.y}px, 0)`;
}

/**
 * 커서를 바꿀지. 마우스처럼 정밀하게 가리키고(pointer: fine) 올려 둘 수 있는(hover) 기기에서만 바꿉니다.
 * 휴대폰 · 태블릿 터치에는 커서가 없어서 그대로 둡니다.
 */
export function wantsCustomCursor(finePointer: boolean, canHover: boolean): boolean {
  return finePointer && canHover;
}

/** 누를 수 있는 것. 이 위에서는 기본 손가락 커서 대신 고소리를 조금 키워 "누를 수 있음" 을 알려 줍니다. */
export const INTERACTIVE_SELECTOR = "a, button, [role='button'], summary, label, select, input[type='range']";

/** 글자를 쓰는 칸. 이 위에서는 고소리를 숨기고 기본 글자 커서(|)를 보여 줍니다. 어디에 쓰는지 보여야 하니까요. */
export const TEXT_FIELD_SELECTOR = "input:not([type='range']):not([type='button']):not([type='submit']), textarea";

/** closest() 만 있으면 되므로 Element 전체 대신 이 모양만 받습니다. (테스트에서 가짜를 넣기 쉬움) */
type Closest = { closest(selector: string): unknown } | null;

/** 커서가 지금 무엇 위에 있는지: 글자 칸 > 누를 수 있는 것 > 그 밖 */
export function cursorMode(target: Closest): "text" | "interactive" | "normal" {
  if (!target) return "normal";
  if (target.closest(TEXT_FIELD_SELECTOR)) return "text";
  if (target.closest(INTERACTIVE_SELECTOR)) return "interactive";
  return "normal";
}
