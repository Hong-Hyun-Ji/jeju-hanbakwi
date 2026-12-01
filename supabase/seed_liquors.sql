-- seed_liquors.sql — 제주 전통주 20건 (실제로 제주에서 빚는 술)
-- 이 파일은 supabase/build_liquors.py 가 supabase/jeju_liquors.json 에서 만듭니다. 직접 고치지 말고 JSON 을 고치세요.
-- 이름 · 양조장 · 도수 · 용량 · 원료는 공개 자료(source_url)에서 확인했고, 설명 글은 직접 썼습니다.
-- 003 · 004 다음에 실행합니다. 같은 code 는 덮어쓰므로 여러 번 실행해도 안전합니다.

-- 예전 가상 샘플(s01~s40)은 지웁니다.
delete from public.liquors where is_sample;

insert into public.liquors
  (code, name, brewery, type, abv, volume_ml, ingredients, area, price, tasting_note, pairing, image, is_sample, source, source_url)
values
  ('j01', '제주우도땅콩생막걸리', '영농조합법인 우도땅콩막걸리', '탁주', 6, 750, array['쌀','입국','우도땅콩 분말']::text[], '제주시 우도면', null, '우도 섬 안에서 빚는 생막걸리입니다. 우도에서 난 땅콩 가루를 넣었고, 제주 지역특산주로 등록되어 있습니다.', '해물파전', '/bottles/j01.svg', false, '이로운넷', 'https://www.eroun.net/news/articleView.html?idxno=34095'),
  ('j02', '우도땅콩생전통주', '영농조합법인 우도땅콩막걸리', '탁주', 6, 750, array['쌀','입국','우도땅콩 분말']::text[], '제주시 우도면', null, '같은 양조장의 생막걸리보다 땅콩 맛과 단맛을 진하게 만든 술입니다. 땅콩향을 넣어 법적으로는 기타주류로 분류됩니다.', '고기국수', '/bottles/j02.svg', false, '이로운넷', 'https://www.eroun.net/news/articleView.html?idxno=34095'),
  ('j03', '패치배치 만다린', '제주곶밭', '탁주', 8, 600, array['멥쌀','감귤','감귤 껍질','당유자 껍질','귤꽃']::text[], '서귀포시', null, '감귤 과육과 껍질, 제주 재래귤 당유자 껍질, 귤꽃까지 넣은 막걸리입니다. 양조장이 감귤밭을 함께 가꿉니다.', '흑돼지 구이', '/bottles/j03.svg', false, '더술닷컴', 'https://thesool.com/front/find/M000000082/view.do?productId=PR00000929'),
  ('j04', '오메기술', '제주샘영농조합법인', '약주', 15, 375, array['쌀','차조','누룩','조릿대','감초']::text[], '제주시 애월읍', 16000, '좁쌀(차조)로 빚는 제주의 옛 술 오메기술을 이은 약주입니다. 13도 제품도 있습니다. 양조장은 2014년 ''찾아가는 양조장''에 뽑혔습니다.', '빙떡', '/bottles/j04.svg', false, '더술닷컴', 'https://thesool.com/front/find/M000000082/view.do?productId=PR00000292'),
  ('j05', '니모메', '제주샘영농조합법인', '약주', 11, 375, array['쌀','누룩','감귤 진피']::text[], '제주시 애월읍', null, '말린 감귤 껍질(진피)을 넣어 빚은 약주입니다. 2017 대한민국 우리술품평회 약·청주 부문 최우수상을 받았습니다.', '옥돔구이', '/bottles/j05.svg', false, '더술닷컴', 'https://thesool.com/front/find/M000000082/view.do?productId=PR00000323'),
  ('j06', '오메기 맑은술', '제주고소리술익는집', '약주', 16, 500, array['좁쌀','쌀','누룩']::text[], '서귀포시 표선면', null, '첨가물 없이 좁쌀 · 쌀 · 누룩만으로 빚는 맑은 술입니다. 양조장은 2018년 ''찾아가는 양조장''에 뽑혔습니다.', '자리물회', '/bottles/j06.svg', false, '더술닷컴', 'https://thesool.com/front/find/M000000082/view.do?productId=PR00000328'),
  ('j07', '맑은바당', '술도가 제주바당', '약주', 15, 375, array['쌀','밀누룩']::text[], '제주시 구좌읍', null, '다섯 달 넘게 숙성한 약주입니다. 단맛을 앞세우기보다 산미가 살아 있게 빚었습니다.', '전복구이', '/bottles/j07.svg', false, '더술닷컴', 'https://thesool.com/front/find/M000000082/view.do?productId=PR00000293'),
  ('j08', '고소리술', '제주샘영농조합법인', '증류주', 40, 375, array['쌀','차조','누룩']::text[], '제주시 애월읍', 35000, '오메기술을 소줏고리(고소리)로 내린 증류주입니다. 29도 제품도 있습니다. 우리술품평회 증류식소주 부문 대상을 여러 번 받았습니다.', '돔베고기', '/bottles/j08.svg', false, '더술닷컴', 'https://thesool.com/front/find/M000000082/view.do?productId=PR00000573'),
  ('j09', '제주술익는집 고소리술', '제주고소리술익는집', '증류주', 40, 400, array['좁쌀','누룩']::text[], '서귀포시 표선면', null, '한 집안에서 대를 이어 빚어 온 고소리술입니다. 김희숙 씨가 이 술로 식품명인 제84호(2018)에 지정되었습니다.', '말고기 육회', '/bottles/j09.svg', false, '더술닷컴', 'https://thesool.com/front/find/M000000082/view.do?productId=PR00000560'),
  ('j10', '세우리', '제주샘영농조합법인', '증류주', 45, 700, array['쌀','산양삼','하수오','구기자']::text[], '제주시 애월읍', 500000, '산양삼 · 하수오 · 구기자 같은 약재를 넣어 내린 고급 증류주입니다.', '육포', '/bottles/j10.svg', false, '더술닷컴', 'https://thesool.com/front/find/M000000082/view.do?productId=PR00000553'),
  ('j11', '신례명주', '주식회사 시트러스', '증류주', 50, 750, array['제주 감귤']::text[], '서귀포시 남원읍', null, '신례리 감귤 농가들이 세운 회사가 감귤 발효액을 증류해 오크통에서 숙성한 술입니다. 2023 몽드셀렉션 금상을 받았습니다.', '초콜릿', '/bottles/j11.svg', false, '더술닷컴', 'https://thesool.com/front/find/M000000082/view.do?productId=PR00000533'),
  ('j12', '귀감', '주식회사 시트러스', '증류주', 25, 350, array['제주 감귤 과즙']::text[], '서귀포시 남원읍', null, '제주 감귤 과즙을 발효한 뒤 증류한 술입니다.', '감귤 샐러드', '/bottles/j12.svg', false, '더술닷컴', 'https://thesool.com/front/find/M000000082/view.do?productId=PR00000503'),
  ('j13', '메밀이슬', '술도가 제주바당', '증류주', 40, 500, array['제주 메밀','입국']::text[], '제주시 구좌읍', null, '제주에서 많이 나는 메밀로 빚어 내린 증류식 소주입니다.', '꿩메밀국수', '/bottles/j13.svg', false, '더술닷컴', 'https://thesool.com/front/find/M000000082/view.do?productId=PR00000522'),
  ('j14', '성산포소주', '술도가 제주바당', '증류주', 25, 360, array['쌀','입국']::text[], '제주시 구좌읍', null, '국산 쌀과 국산 효모로 빚은 증류식 소주입니다.', '고등어회', '/bottles/j14.svg', false, '더술닷컴', 'https://thesool.com/front/find/M000000082/view.do?productId=PR00001296'),
  ('j15', '제주낭만', '술도가 제주바당', '증류주', 40, 500, array['쌀','백도라지']::text[], '제주시 구좌읍', null, '쌀에 백도라지를 더해 내린 증류주입니다.', '갈치구이', '/bottles/j15.svg', false, '더술닷컴', 'https://thesool.com/front/find/M000000082/view.do?productId=PR00000519'),
  ('j16', '별그리안 초설감', '백록주가', '증류주', 40, 350, array['제주 감귤']::text[], '제주시', null, '제주 감귤을 발효해 증류한 술입니다.', '치즈', '/bottles/j16.svg', false, '더술닷컴', 'https://thesool.com/front/find/M000000082/view.do?productId=PR00001272'),
  ('j17', '혼디주', '주식회사 시트러스', '과실주', 12, 330, array['제주 감귤']::text[], '서귀포시 남원읍', null, '누룩 없이 껍질 벗긴 감귤의 즙만 낮은 온도에서 발효한 술입니다. 신례명주를 내리는 바탕술이기도 합니다.', '해산물 샐러드', '/bottles/j17.svg', false, '한국경제', 'https://www.hankyung.com/article/202510045991i'),
  ('j18', '마셔블랑', '주식회사 시트러스', '과실주', 12, 750, array['감귤 과즙','한라봉 즙']::text[], '서귀포시 남원읍', null, '혼디주와 같은 감귤에 한라봉 즙을 더한 감귤 와인입니다. 2018년에 나왔습니다.', '회', '/bottles/j18.svg', false, '더술닷컴', 'https://thesool.com/front/find/M000000082/view.do?productId=PR00000389'),
  ('j19', '1950 제주 감귤와인', '농업회사법인 ㈜제주양조장', '과실주', 12, 750, array['제주 감귤']::text[], '제주시 조천읍', 42000, '모양이 고르지 않아 팔기 어려운 제주 감귤을 발효해 만든 화이트 와인입니다. 즙을 술에 섞는 담금주와 달리 감귤 자체를 발효합니다.', '흰살생선 구이', '/bottles/j19.svg', false, '제주양조장 공식몰', 'https://wine1950.com/SHOP/?idx=34'),
  ('j20', '귤로만', '농업회사법인 제주와이너리', '과실주', 10, 700, array['제주 감귤 과즙']::text[], '제주시 애월읍', null, '곡물 없이 감귤즙만 발효한 과실주입니다. 8.5도 제품도 있습니다.', '디저트', '/bottles/j20.svg', false, '비짓제주', 'https://www.visitjeju.net/kr/detail/view?contentsid=CNTS_200000000007599')
on conflict (code) do update set
  name = excluded.name, brewery = excluded.brewery, type = excluded.type, abv = excluded.abv,
  volume_ml = excluded.volume_ml, ingredients = excluded.ingredients, area = excluded.area,
  price = excluded.price, tasting_note = excluded.tasting_note, pairing = excluded.pairing,
  image = excluded.image, is_sample = excluded.is_sample, source = excluded.source,
  source_url = excluded.source_url, updated_at = now();
