-- 004_liquors_real.sql — 전통주 도감을 실제 제주 술로 바꾸면서 필요한 칸 (my-jeju 브랜치)
-- Supabase 대시보드 > SQL Editor 에서 003 다음에 실행합니다. (여러 번 실행해도 안전)
-- 데이터는 supabase/seed_liquors.sql 로 넣습니다.

-- 가격은 확인한 출처가 있을 때만 적습니다. 모르면 비워 둡니다(지어낸 값을 넣지 않기 위해).
alter table public.liquors alter column price drop not null;

-- 사실 정보(이름 · 도수 · 용량 · 원료)를 어디서 확인했는지 남깁니다. 화면에도 보여 줍니다.
alter table public.liquors add column if not exists source     text not null default '';
alter table public.liquors add column if not exists source_url text;
