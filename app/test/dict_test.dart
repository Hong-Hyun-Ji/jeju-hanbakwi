import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/content.dart';
import 'package:jeju_hanbakwi/dict.dart';
import 'package:jeju_hanbakwi/i18n.dart';
import 'package:jeju_hanbakwi/models/liquor.dart';

import 'support.dart';

/// 글 사전 — 웹 brewery/src/lib/dict/dict.test.ts 의 확인을 앱에서도 합니다.
/// 세 언어의 모양(열쇠 · 목록 길이)이 같아야 언어를 바꿔도 화면이 죽지 않습니다.
void main() {
  final dicts = loadTestDicts();
  final ko = dicts[Lang.ko]!;

  /// 두 값의 모양을 비교합니다. 글은 내용이 달라도 되고, 열쇠와 목록 길이 · 참거짓 · 숫자는 같아야 합니다.
  void sameShape(dynamic a, dynamic b, String path) {
    if (a is Map) {
      expect(b, isA<Map>(), reason: path);
      expect((b as Map).keys.toSet(), a.keys.toSet(), reason: '$path 의 열쇠');
      for (final k in a.keys) {
        sameShape(a[k], b[k], '$path.$k');
      }
    } else if (a is List) {
      expect(b, isA<List>(), reason: path);
      expect((b as List).length, a.length, reason: '$path 의 길이');
      for (var i = 0; i < a.length; i++) {
        sameShape(a[i], b[i], '$path[$i]');
      }
    } else if (a is String) {
      expect(b, isA<String>(), reason: path);
    } else if (path.endsWith('.verticalTitle')) {
      // 세로쓰기는 한국어 · 중국어만 씁니다(영어는 가로). 언어마다 다른 게 맞는 유일한 값입니다.
      expect(b, isA<bool>(), reason: path);
    } else {
      // 참거짓(draft · done) · 숫자(afterStep) 는 언어와 상관없이 같아야 합니다.
      expect(b, a, reason: path);
    }
  }

  test('메뉴는 제주 술(역사 · 도감)로 시작해 회사 · 문의로 끝납니다 (웹 dict.test.ts 와 같음)', () {
    final ids = ko.items('nav').map((n) => n['id']).toList();
    expect(ids.take(2), ['history', 'liquors']);
    expect(ids.skip(ids.length - 2), ['company', 'partner']);
  });

  for (final lang in [Lang.en, Lang.zh]) {
    test('${lang.name} 사전의 모양이 한국어와 같습니다', () {
      sameShape(_json(Lang.ko), _json(lang), lang.name);
    });
  }

  for (final lang in Lang.values) {
    group(lang.name, () {
      final t = dicts[lang]!;
      test('메뉴 id 가 한국어와 같습니다', () {
        expect(t.items('nav').map((n) => n['id']), ko.items('nav').map((n) => n['id']));
      });
      test('도감의 전체 · 네 종류 탭에 이름과 이야기가 모두 있습니다', () {
        for (final f in liquorFilters) {
          expect(t.text('liquor.types.$f'), isNotEmpty);
          expect(t.text('liquor.stories.$f.title'), isNotEmpty);
        }
      });
      test('제주 술 이야기의 종류는 도감 탭에 있는 값입니다', () {
        for (final c in t.items('liquorStory.chapters')) {
          expect(liquorFilters, contains(c.s('type')));
        }
      });
      test('술 개수 · 보러 가기 문구에 자리({0})가 있습니다', () {
        expect(t.fill('liquor.count', [20]), contains('20'));
        expect(t.text('liquorStory.explore'), contains('{0}'));
      });
      test('술 빚기 단계 이름이 일곱 개입니다 (곡식 → 완성)', () {
        expect(t.texts('brew.stepNames').length, 7);
      });
    });
  }

  test('꽃술 그림의 id 가 글 사전과 같은 순서입니다', () {
    expect(flowerAssets.map((f) => f.id), ko.items('flowers.items').map((f) => f['id']));
  });

  test('찾아가는 양조장 → 체험 프로그램 연결: 줄 수가 같고 가리키는 클래스가 있습니다', () {
    expect(experienceToProgram.length, ko.pairs('experience.rows').length);
    final count = ko.items('program.items').length;
    for (final target in experienceToProgram.whereType<int>()) {
      expect(target, lessThan(count));
    }
  });

  test('앱에 넣은 사진 파일이 실제로 있습니다', () {
    for (final path in [...flowerAssets.map((f) => f.image), ...craftImages, experienceImage, heroArt]) {
      expect(File(path).existsSync(), isTrue, reason: path);
    }
  });

  test('없는 경로를 꺼내면 오류로 알려 줍니다(오타 찾기)', () {
    expect(() => ko.text('history.없는열쇠'), throwsArgumentError);
  });
}

// 사전 파일 전체를 그대로 읽습니다.
Map<String, dynamic> _json(Lang lang) => jsonDecode(File('assets/dict/${lang.name}.json').readAsStringSync()) as Map<String, dynamic>;
