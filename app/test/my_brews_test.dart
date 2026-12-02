import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/brew_sim.dart';
import 'package:jeju_hanbakwi/controllers/my_brews_controller.dart';
import 'package:jeju_hanbakwi/my_brews.dart';

/// 나의 도감의 규칙 시험 (웹 brewery/src/lib/myBrews.test.ts 와 같은 내용)
void main() {
  MyBrew brew(
    String id, {
    BrewPath path = BrewPath.takju,
    String name = '술',
    int now = 0,
  }) => makeBrew(
    name: name,
    defaultName: '나만의 제주 술',
    grain: Grain.rice,
    temp: Temp.mild,
    days: 7,
    path: path,
    vessel: Vessel.none,
    abv: 7,
    ml: path == BrewPath.distill ? 300 : null,
    sour: false,
    now: now,
    id: id,
  );

  group('makeBrew', () {
    test('이름이 비었으면 기본 이름, 앞뒤 빈칸은 지움', () {
      expect(brew('a', name: '   ').name, '나만의 제주 술');
      expect(brew('a', name: ' 우리 술 ').name, '우리 술');
    });

    test('이름은 12자까지 (한글 · 이모지도 한 글자로 셈)', () {
      expect(brew('a', name: '가나다라마바사아자차카타파하').name, '가나다라마바사아자차카타');
      expect(
        brew('a', name: '🍶🍶🍶🍶🍶🍶🍶🍶🍶🍶🍶🍶🍶').name.runes.length,
        nameMax,
      );
    });
  });

  group('parseMyBrews', () {
    test('비었거나 깨진 글이면 빈 목록', () {
      expect(parseMyBrews(null), isEmpty);
      expect(parseMyBrews(''), isEmpty);
      expect(parseMyBrews('{망가짐'), isEmpty);
      expect(parseMyBrews('{"a":1}'), isEmpty);
    });

    test('저장한 그대로 다시 읽고, 모양이 틀린 항목만 버림', () {
      final list = [brew('a'), brew('b', path: BrewPath.distill)];
      final good = encodeMyBrews(list);
      final back = parseMyBrews(
        '${good.substring(0, good.length - 1)},{"id":"x","path":"wine"},3]',
      );
      expect(back.map((b) => b.id), ['a', 'b']);
      expect(back[1].ml, 300);
      expect(back[1].path, BrewPath.distill);
    });

    test('웹이 저장한 모양(JSON 키 · 값)을 그대로 읽음', () {
      const web =
          '[{"id":"w","name":"한라","createdAt":1764633600000,"grain":"millet","temp":"cool","days":20,'
          '"path":"yakju","vessel":"onggi","abv":14.2,"ml":null,"sour":false}]';
      final b = parseMyBrews(web).single;
      expect(b.grain, Grain.millet);
      expect(b.temp, Temp.cool);
      expect(b.vessel, Vessel.onggi);
      expect(b.abv, 14.2);
    });
  });

  test('addBrew: 새 술이 맨 앞, 같은 id 는 하나만, 최대 개수까지', () {
    var list = <MyBrew>[];
    for (var i = 0; i < maxBrews + 5; i++) {
      list = addBrew(list, brew('$i'));
    }
    expect(list, hasLength(maxBrews));
    expect(list.first.id, '${maxBrews + 4}');
    list = addBrew(list, brew('${maxBrews + 4}', name: '다시'));
    expect(list.where((b) => b.id == '${maxBrews + 4}'), hasLength(1));
    expect(list.first.name, '다시');
  });

  test('removeBrew · countByPath', () {
    final list = [
      brew('a'),
      brew('b', path: BrewPath.distill),
      brew('c', path: BrewPath.distill),
    ];
    expect(removeBrew(list, 'b').map((b) => b.id), ['a', 'c']);
    expect(countByPath(list), {
      BrewPath.takju: 1,
      BrewPath.yakju: 0,
      BrewPath.distill: 2,
    });
  });

  test('formatDate: 2026.12.02 모양', () {
    expect(
      formatDate(DateTime(2026, 12, 2, 23, 59).millisecondsSinceEpoch),
      '2026.12.02',
    );
  });

  group('MyBrewsController', () {
    test('불러오기 전에는 null, 불러오면 목록', () async {
      final c = MyBrewsController(
        MemoryMyBrewsStore(encodeMyBrews([brew('a')])),
      );
      expect(c.brews, isNull);
      await c.load();
      expect(c.brews!.single.id, 'a');
    });

    test('불러오기 전에 담아도 예전 술을 지우지 않음', () async {
      final store = MemoryMyBrewsStore(encodeMyBrews([brew('old')]));
      final c = MyBrewsController(store);
      expect(await c.save(brew('new')), isTrue);
      expect(parseMyBrews(store.value).map((b) => b.id), ['new', 'old']);
    });

    test('저장소에 못 쓰면 false, 목록은 그대로', () async {
      final store = MemoryMyBrewsStore(encodeMyBrews([brew('a')]))
        ..failWrites = true;
      final c = MyBrewsController(store);
      await c.load();
      expect(await c.save(brew('b')), isFalse);
      expect(c.brews!.map((b) => b.id), ['a']);
      expect(await c.remove('a'), isFalse);
      expect(c.brews, hasLength(1));
    });
  });
}
