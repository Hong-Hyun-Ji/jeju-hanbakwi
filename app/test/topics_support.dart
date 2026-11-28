// 기업 주제 샘플 응답 (docs/api.md 의 모양). support.dart 의 FakeApi 와 테스트가 함께 씁니다.
// support.dart 가 이 파일을 내보내므로 테스트는 support.dart 만 가져오면 됩니다.

import 'support.dart';

List<Map<String, dynamic>> topicsJson() => [
  for (final (id, company, field) in [('coast', '트윈쉽스', '관광'), ('global', '함께공', '다문화'), ('local', '탐라아라길', '지역 특산')])
    {'id': id, 'company': company, 'field': field, 'question': '$company 의 질문', 'title': '$id 샘플 기능', 'summary': '$id 요약'},
];

Map<String, dynamic> coastJson() => {
  'sections': [
    {'id': 'north', 'label': '북쪽 해안', 'count': 2},
    {'id': 'east', 'label': '동쪽', 'count': 1},
    {'id': 'south', 'label': '남쪽', 'count': 0},
    {'id': 'west', 'label': '서쪽', 'count': 0},
  ],
  'kinds': ['포구 · 항', '해변', '해안 명소'],
  'items': [
    {...spotJson(id: 1, title: '함덕 해변'), 'kind': '해변', 'section': 'north'},
    {...spotJson(id: 2, title: '김녕 포구'), 'kind': '포구 · 항', 'section': 'north'},
    {...spotJson(id: 3, title: '성산 해안'), 'kind': '해안 명소', 'section': 'east'},
  ],
};

Map<String, dynamic> globalJson({String lang = 'en'}) => {
  'lang': lang,
  'langs': [
    {'code': 'en', 'label': 'English'},
    {'code': 'ja', 'label': '日本語'},
    {'code': 'zh', 'label': '中文'},
  ],
  'labels': {
    'why': 'Why Jeju',
    'quiz': 'Find your Jeju',
    'quiz_hint': 'Pick one answer each',
    'result': 'Your Jeju is',
    'retry': 'Start over',
    'picks': 'Places to start with',
    'tips': 'Good to know',
    'detail': 'See details',
    'more': 'See more',
    'korean_note': 'Names are shown in Korean on signs.',
  },
  'hero': {'title': 'Hello Jeju', 'body': 'An island of sea and hills.'},
  'reasons': [
    {'title': 'Nature', 'body': 'Volcanic scenery.'},
  ],
  'tips': [
    {'title': 'Rent a car', 'body': 'Buses are slow.'},
  ],
  'themes': {'바다': 'Sea', '오름': 'Hills'},
  'picks': [
    {'theme': '바다', 'name': 'Udo Island', 'blurb': 'A small island.', 'spot': spotJson(id: 1, title: '우도')},
    {'theme': '오름', 'name': 'Saebyeol Oreum', 'blurb': 'Sunset hill.', 'spot': null},
  ],
  'quiz': [
    {
      'id': 'q1',
      'text': 'Pick a morning',
      'options': [
        {'theme': '바다', 'label': 'Beach walk'},
        {'theme': '오름', 'label': 'Hill hike'},
      ],
    },
    {
      'id': 'q2',
      'text': 'Pick a dinner',
      'options': [
        {'theme': '바다', 'label': 'Seafood'},
        {'theme': '오름', 'label': 'Black pork'},
      ],
    },
  ],
};

Map<String, dynamic> localJson({int month = 11}) => {
  'month': month,
  'notice': '수업용 샘플 자료입니다.',
  'drinks': [
    {
      'id': 'omegi',
      'name': '오메기술',
      'kind': '맑은 술(약주)',
      'strength': '13~16도',
      'story': '조로 빚습니다.',
      'taste': '은은한 단맛',
      'pairing': ['옥돔구이', '빙떡'],
    },
  ],
  'products': [
    {'id': 'bangeo', 'name': '방어', 'kind': '수산물', 'area': '모슬포', 'months': [11, 12], 'note': '겨울 방어', 'in_season': month == 11},
    {'id': 'gam', 'name': '한라봉', 'kind': '과일', 'area': '서귀포', 'months': [1, 2], 'note': '새콤달콤', 'in_season': false},
  ],
  'breweries': [
    {'id': 'saemju', 'name': '제주샘주', 'area': '제주시', 'town': '애월읍', 'lat': 33.433, 'lng': 126, 'drinks': ['오메기술'], 'note': '마을 양조장'},
  ],
};
