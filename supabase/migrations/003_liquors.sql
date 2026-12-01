-- 003_liquors.sql — 제주 전통주 테이블 (my-jeju 브랜치에서 더함)
-- Supabase 대시보드 > SQL Editor 에서 001 · 002 다음에 실행합니다. (여러 번 실행해도 안전)
-- 데이터는 supabase/seed_liquors.sql 로 넣습니다.

create table if not exists public.liquors (
  id            bigint generated always as identity primary key,
  code          text not null unique,                  -- 샘플 번호 (s01 ~ s40). 다시 넣어도 한 줄만 유지
  name          text not null,
  brewery       text not null,
  type          text not null check (type in ('탁주', '약주', '증류주', '과실주')),
  abv           numeric(4, 1) not null check (abv > 0 and abv <= 60),  -- 도수(%)
  volume_ml     integer not null,
  ingredients   text[] not null default '{}',
  area          text not null default '',              -- 양조장이 있는 읍 · 면
  price         integer not null check (price >= 0),   -- 원
  tasting_note  text not null default '',
  pairing       text not null default '',              -- 어울리는 음식
  image         text,                                  -- brewery/public 안의 그림 경로
  is_sample     boolean not null default true,         -- 가상 데이터면 true (화면에 "샘플" 표시)
  updated_at    timestamptz not null default now()
);

create index if not exists liquors_type_idx on public.liquors (type);

-- 서버(service_role)만 읽고 씁니다. 화면은 서버 주소(/liquors)로만 받습니다.
alter table public.liquors enable row level security;
revoke all on public.liquors from anon, authenticated;
grant  all on public.liquors to service_role;
