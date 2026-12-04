-- 005_liquors_i18n.sql — 전통주 이름 · 설명의 영어 · 중국어 번역 칸 (my-jeju 브랜치)
-- Supabase 대시보드 > SQL Editor 에서 004 다음에 실행합니다. (여러 번 실행해도 안전)
-- 데이터는 supabase/seed_liquors.sql 을 다시 실행해 넣습니다.

-- 모양: { "en": { name, brewery, area, tasting_note, pairing }, "zh": { ... } }
-- 번역이 없는 술은 null 로 두고, 화면이 한국어로 대신 보여 줍니다.
alter table public.liquors add column if not exists i18n jsonb;
