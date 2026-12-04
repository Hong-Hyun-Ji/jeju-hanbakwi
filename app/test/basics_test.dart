import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/age_gate.dart';
import 'package:jeju_hanbakwi/dict.dart';
import 'package:jeju_hanbakwi/i18n.dart';
import 'package:jeju_hanbakwi/models/liquor.dart';
import 'package:jeju_hanbakwi/widgets/bottle_image.dart';
import 'package:jeju_hanbakwi/widgets/brew_art.dart';

import 'support.dart';

/// 화면 없이 확인하는 작은 순수 함수들 (나이 확인 · 가격 · 번호 · 글 채우기 · 전통주 모양 · 그림 좌표)
void main() {
  group('isAgeConfirmed (웹 ageGate.test.ts 와 같음)', () {
    final now = DateTime.utc(2026, 12, 1).millisecondsSinceEpoch;
    const day = 24 * 60 * 60 * 1000;

    test('한 번도 누르지 않았으면 다시 묻습니다', () => expect(isAgeConfirmed(null, now), isFalse));
    test("어제 '예' 를 눌렀으면 묻지 않습니다", () => expect(isAgeConfirmed('${now - day}', now), isTrue));
    test('$ageGateDays일이 지나면 다시 묻습니다', () {
      expect(isAgeConfirmed('${now - ageGateDays * day}', now), isFalse);
    });
    test('이상한 값 · 미래 시각은 믿지 않습니다', () {
      expect(isAgeConfirmed('yes', now), isFalse);
      expect(isAgeConfirmed('${now + day}', now), isFalse);
    });
  });

  group('formatPrice', () {
    test("한국어는 '원', 세 자리마다 쉼표", () => expect(formatPrice(18000), '18,000원'));
    test('영어는 ₩ 기호를 앞에', () => expect(formatPrice(18000, Lang.en), '₩18,000'));
    test("중국어는 '韩元'", () => expect(formatPrice(18000, Lang.zh), '18,000韩元'));
    test('큰 수 · 작은 수', () {
      expect(formatPrice(1234567), '1,234,567원');
      expect(formatPrice(900), '900원');
    });
  });

  test('wrapIndex: 끝에서 넘어가면 처음으로, 처음에서 뒤로 가면 끝으로', () {
    expect(wrapIndex(5, 1, 6), 0);
    expect(wrapIndex(0, -1, 6), 5);
    expect(wrapIndex(0, 1, 0), 0);
  });

  test('twoDigits', () {
    expect(twoDigits(3), '03');
    expect(twoDigits(12), '12');
  });

  test('keepAll: 한글 글자 사이에만 "끊지 마" 표시를 넣고, 띄어쓰기 · 영어 · 중국어는 그대로', () {
    expect(keepAll('제주 술'), '제⁠주 술');
    expect(keepAll('Jeju 酒'), 'Jeju 酒');
    expect(keepAll('https://a.b/c'), 'https://a.b/c');
  });

  test('글 사전의 종류 값(type)은 서버에 보내므로 바꾸지 않습니다', () {
    final d = Dict(Lang.ko, {
      'a': [
        {'type': '약주', 'title': '오메기술'},
      ],
    });
    expect(d.items('a').first['type'], '약주');
    expect(d.items('a').first['title'], '오⁠메⁠기⁠술');
  });

  group('가운뎃점 (웹 glue.test.ts 와 같음)', () {
    test('glueDots: 점 앞 띄어쓰기만 줄바꿈 없는 공백으로, 점 뒤 띄어쓰기는 그대로', () {
      expect(glueDots('이름 · 양조장'), '이름 · 양조장');
      expect(dot, ' · ');
      expect(glueDots('제주 술'), '제주 술');
    });
    test('글 사전을 읽으면 점 앞 일반 띄어쓰기가 남지 않습니다', () {
      final d = Dict(Lang.en, {'a': 'Jeju · spirits', 'list': ['x · y']});
      expect(d.text('a'), 'Jeju · spirits');
      expect(d.texts('list').first, 'x · y');
    });
  });

  test('fillTemplate: {0} 자리에 값을 넣습니다', () {
    expect(fillTemplate('{0}가지', [20]), '20가지');
    expect(fillTemplate('See {0}', ['Takju']), 'See Takju');
  });

  group('Liquor', () {
    test('서버 JSON 을 읽습니다 (가격 없음 → null)', () {
      final l = Liquor.fromJson(liquorJson(price: null));
      expect(l.name, '고소리술');
      expect(l.abv, 40);
      expect(l.volumeMl, 400);
      expect(l.price, isNull);
      expect(l.ingredients, ['차조', '누룩']);
    });
    test('i18n: 영어 · 중국어 번역을 읽고, 한국어는 원래 값 그대로', () {
      final l = Liquor.fromJson(liquorJson(i18n: i18nJson()));
      expect(l.textFor(Lang.ko).name, '고소리술');
      expect(l.textFor(Lang.ko).tastingNote, '맛 설명');
      expect(l.textFor(Lang.en).name, 'Gosori-sul');
      expect(l.textFor(Lang.en).area, 'Pyoseon-myeon, Seogwipo City');
      expect(l.textFor(Lang.zh).name, '古所里酒');
      expect(l.textFor(Lang.zh).pairing, '黑猪肉');
    });
    test('i18n: 번역이 없으면(null · 칸 없음) 한국어로 대신', () {
      final none = Liquor.fromJson(liquorJson());
      expect(none.i18n, isEmpty);
      expect(none.textFor(Lang.en).name, '고소리술');
      expect(none.textFor(Lang.zh).brewery, '제주고소리술익는집');
    });
    test('i18n: 번역의 한 칸이 비어 있으면 그 칸만 한국어로 대신', () {
      final json = i18nJson();
      (json['en'] as Map<String, dynamic>)['pairing'] = '  ';
      final l = Liquor.fromJson(liquorJson(i18n: json));
      expect(l.textFor(Lang.en).name, 'Gosori-sul');
      expect(l.textFor(Lang.en).pairing, '흑돼지');
    });
    test('웹 그림 경로를 앱 그림으로 바꿉니다. 앱에 없는 그림은 null', () {
      expect(bottleAsset('/bottles/j01.svg'), 'assets/bottles/j01.svg');
      expect(bottleAsset('/bottles/j20.svg'), 'assets/bottles/j20.svg');
      expect(bottleAsset('/bottles/j21.svg'), isNull);
      expect(bottleAsset('/samples/x.svg'), isNull);
      expect(bottleAsset(null), isNull);
    });
    test('sourceHost: 주소에서 www 를 뗀 이름만', () {
      expect(sourceHost('https://www.thesool.com/front/x'), 'thesool.com');
      expect(sourceHost('not a url'), '');
      expect(sourceHost(null), '');
    });
  });

  group('그림 좌표', () {
    test('svgPath: 웹 SVG 의 M · L · Q · Z 를 읽습니다', () {
      final p = svgPath('M100 110 Q60 140 62 220 L210 335 Z');
      final b = p.getBounds();
      expect(b.left, lessThan(100));
      expect(b.bottom, 335);
    });
    test('loopPhase: 늦게 시작한 만큼 밀리고, 길이마다 되풀이됩니다', () {
      expect(loopPhase(0, 7.2, 2.4, 0), 0);
      expect(loopPhase(0.5 / 7.2, 7.2, 1.0, 0), closeTo(0.5, 1e-9));
      expect(loopPhase(0, 7.2, 1.0, 0.25), closeTo(0.75, 1e-9));
    });
  });

  test('병 그림의 글꼴을 앱 글꼴로 바꿉니다 (크롬에서 한글이 네모로 보이던 문제)', () {
    const svg = '<text font-family="Noto Serif KR, serif">술</text>';
    expect(BottleImage.useAppFont(svg), '<text font-family="Pretendard">술</text>');
  });

  test('그림 파일이 앱에 모두 있습니다 (병 20장)', () {
    final dicts = loadTestDicts();
    expect(dicts.length, 3);
    for (var i = 1; i <= bottleCount; i++) {
      expect(bottleAsset('/bottles/j${twoDigits(i)}.svg'), isNotNull);
    }
  });
}
