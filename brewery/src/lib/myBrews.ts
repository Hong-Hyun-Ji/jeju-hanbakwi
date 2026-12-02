// 나의 도감: 술 빚기 체험에서 완성한 술을 이 기기(브라우저)에 모아 둡니다.
// 로그인이 없어서 서버가 아니라 브라우저 저장소(localStorage)에 둡니다. 다른 기기와는 공유되지 않습니다.
// 저장된 글은 사용자가 고칠 수도 있어서, 읽을 때 모양을 하나하나 확인하고 이상한 항목은 버립니다.
import type { BrewPath, Grain, Temp, Vessel } from "@/lib/brewSim";

export const MY_BREWS_KEY = "tamra-aragil:my-brews";
/** 너무 많이 쌓이지 않게 최근 것만 남깁니다. */
export const MAX_BREWS = 30;
export const NAME_MAX = 12;

export type MyBrew = {
  id: string;
  name: string;
  createdAt: number; // 밀리초
  grain: Grain;
  temp: Temp;
  days: number;
  path: BrewPath;
  vessel: Vessel;
  abv: number;
  /** 증류주만 받은 양(ml). 탁주 · 약주는 null */
  ml: number | null;
  sour: boolean;
};

const GRAINS: readonly Grain[] = ["rice", "millet", "barley"];
const TEMPS: readonly Temp[] = ["cool", "mild", "hot"];
const PATHS: readonly BrewPath[] = ["takju", "yakju", "distill"];
const VESSELS: readonly Vessel[] = ["onggi", "oak", "none"];

function isMyBrew(v: unknown): v is MyBrew {
  if (typeof v !== "object" || v === null) return false;
  const b = v as Record<string, unknown>;
  return (
    typeof b.id === "string" &&
    typeof b.name === "string" &&
    typeof b.createdAt === "number" &&
    GRAINS.includes(b.grain as Grain) &&
    TEMPS.includes(b.temp as Temp) &&
    typeof b.days === "number" &&
    PATHS.includes(b.path as BrewPath) &&
    VESSELS.includes(b.vessel as Vessel) &&
    typeof b.abv === "number" &&
    (b.ml === null || typeof b.ml === "number") &&
    typeof b.sour === "boolean"
  );
}

/** 저장소에서 읽은 글 → 목록. 비었거나 깨졌으면 빈 목록, 모양이 틀린 항목은 버립니다. */
export function parseMyBrews(raw: string | null): MyBrew[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? data.filter(isMyBrew) : [];
  } catch {
    return [];
  }
}

/** 체험 결과 → 저장할 술 한 병. 이름이 비었으면 기본 이름, 길면 자릅니다. */
export function makeBrew(
  input: Omit<MyBrew, "id" | "createdAt" | "name"> & { name: string },
  defaultName: string,
  now: number,
  id: string,
): MyBrew {
  const name = input.name.trim().slice(0, NAME_MAX) || defaultName;
  return { ...input, name, id, createdAt: now };
}

/** 새 술을 맨 앞에 넣고, 최대 개수를 넘으면 오래된 것을 버립니다. */
export function addBrew(list: readonly MyBrew[], brew: MyBrew): MyBrew[] {
  return [brew, ...list.filter((b) => b.id !== brew.id)].slice(0, MAX_BREWS);
}

export function removeBrew(list: readonly MyBrew[], id: string): MyBrew[] {
  return list.filter((b) => b.id !== id);
}

/** 종류별 개수 (탁주 · 약주 · 증류주) */
export function countByPath(list: readonly MyBrew[]): Record<BrewPath, number> {
  const out: Record<BrewPath, number> = { takju: 0, yakju: 0, distill: 0 };
  for (const b of list) out[b.path] += 1;
  return out;
}

/** 2026-12-02 처럼 (언어와 상관없이 같은 모양) */
export function formatDate(ms: number): string {
  const d = new Date(ms);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`;
}
