import 'dart:async';

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/age_gate.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/brew_sim.dart';
import 'package:jeju_hanbakwi/controllers/age_gate_controller.dart';
import 'package:jeju_hanbakwi/controllers/brew_controller.dart';
import 'package:jeju_hanbakwi/controllers/liquors_controller.dart';
import 'package:jeju_hanbakwi/models/liquor.dart';

import '../support.dart';

/// 늦게 답하는 서버: 종류마다 완료를 손으로 시킵니다(빨리 바꾼 탭의 옛 답 시험용).
class SlowApi extends ApiClient {
  SlowApi() : super(baseUrl: 'http://fake');
  final Map<String, Completer<LiquorList>> pending = {};

  @override
  Future<LiquorList> getLiquors(String type, {String q = '', int? cursor}) => (pending[type] = Completer<LiquorList>()).future;
}

void main() {
  group('LiquorsController', () {
    final items = [
      Liquor.fromJson(liquorJson(id: 1, name: '고소리술', type: '증류주')),
      Liquor.fromJson(liquorJson(id: 2, name: '오메기술', type: '약주')),
    ];

    test('처음에는 불러오는 중, 받으면 ok 와 목록', () async {
      final c = LiquorsController(api: FakeApi(items: items));
      expect(c.status, LoadStatus.loading);
      await c.load();
      expect(c.status, LoadStatus.ok);
      expect(c.total, 2);
    });

    test('종류를 고르면 그 종류로 다시 받습니다. 같은 종류는 다시 받지 않습니다', () async {
      final api = FakeApi(items: items);
      final c = LiquorsController(api: api);
      await c.load();
      await c.select('약주');
      await c.select('약주');
      expect(api.calls, ['전체', '약주']);
      expect(c.items.single.name, '오메기술');
    });

    test('검색어를 넣으면 그 검색어로 받고, 같은 검색어는 다시 받지 않고, 비우면 전체입니다', () async {
      final api = FakeApi(items: items);
      final c = LiquorsController(api: api);
      await c.load();
      await c.submit(' 오메기 ');
      await c.submit('오메기');
      expect(api.queries, ['', '오메기']);
      expect(c.items.single.name, '오메기술');
      await c.submit('');
      expect(c.total, 2);
    });

    test('글자를 칠 때는 0.3초 쉰 뒤 마지막 글자로 한 번만 받습니다', () async {
      final api = FakeApi(items: items);
      final c = LiquorsController(api: api);
      await c.load();
      c.search('고');
      c.search('고소');
      await Future<void>.delayed(const Duration(milliseconds: 450));
      expect(api.queries, ['', '고소']);
      c.dispose();
    });

    test('커서로 이어 받아 뒤에 붙이고, 끝나면 더 받지 않습니다', () async {
      final api = FakeApi(items: items)..pageSize = 1;
      final c = LiquorsController(api: api);
      await c.load();
      expect(c.items.map((l) => l.id), [1]);
      expect(c.nextCursor, 1);
      await c.loadMore();
      expect(c.items.map((l) => l.id), [1, 2]);
      expect(c.nextCursor, isNull);
      expect(api.cursors, [null, 1]);
      await c.loadMore(); // 끝이라 아무 일도 없음
      expect(api.cursors, [null, 1]);
      expect(c.total, 2);
    });

    test('이어 받는 중에 종류를 바꾸면 늦게 온 옛 답은 버립니다', () async {
      final api = SlowApi();
      final c = LiquorsController(api: api);
      final first = c.load();
      api.pending['전체']!.complete(LiquorList(items: [Liquor.fromJson(liquorJson(id: 1))], total: 2, nextCursor: 1));
      await first;
      final more = c.loadMore();
      final old = api.pending['전체']!;
      final next = c.select('약주');
      api.pending['약주']!.complete(LiquorList(items: [Liquor.fromJson(liquorJson(id: 9, type: '약주'))], total: 1));
      await next;
      old.complete(LiquorList(items: [Liquor.fromJson(liquorJson(id: 2))], total: 2));
      await more;
      expect(c.items.map((l) => l.id), [9]);
    });

    test('서버가 꺼져 있으면 error 와 메시지, 다시 시도로 회복', () async {
      final api = FakeApi(items: items, fail: true);
      final c = LiquorsController(api: api);
      await c.load();
      expect(c.status, LoadStatus.error);
      expect(c.message, isNotEmpty);
      api.fail = false;
      await c.retry();
      expect(c.status, LoadStatus.ok);
    });

    test('탭을 빨리 바꾸면 늦게 온 옛 답은 버립니다', () async {
      final api = SlowApi();
      final c = LiquorsController(api: api);
      final first = c.load(); // 전체
      final second = c.select('약주');
      api.pending['약주']!.complete(LiquorList(items: [items[1]], total: 1));
      await second;
      api.pending['전체']!.complete(LiquorList(items: items, total: 2));
      await first;
      expect(c.type, '약주');
      expect(c.total, 1);
    });

    test('화면이 닫힌 뒤 답이 와도 오류가 나지 않습니다', () async {
      final api = SlowApi();
      final c = LiquorsController(api: api);
      final f = c.load();
      c.dispose();
      api.pending['전체']!.complete(LiquorList(items: items, total: 2));
      await f;
    });
  });

  group('AgeGateController', () {
    final now = DateTime.utc(2026, 12, 1).millisecondsSinceEpoch;

    test('적어 둔 값이 없으면 묻고, "예" 를 누르면 지금 시각을 적습니다', () async {
      final store = MemoryAgeStore();
      final c = AgeGateController(store: store, now: () => now);
      expect(c.status, AgeGateStatus.checking);
      await c.load();
      expect(c.status, AgeGateStatus.asking);
      await c.yes();
      expect(c.status, AgeGateStatus.passed);
      expect(store.value, '$now');
    });

    test('30일 안에 "예" 를 눌렀으면 묻지 않습니다', () async {
      final c = AgeGateController(store: MemoryAgeStore('${now - 1000}'), now: () => now);
      await c.load();
      expect(c.status, AgeGateStatus.passed);
    });

    test('"아니요" → 이용 불가 안내, "다시 선택하기" → 다시 묻기. 저장은 하지 않습니다', () async {
      final store = MemoryAgeStore();
      final c = AgeGateController(store: store, now: () => now);
      await c.load();
      c.no();
      expect(c.status, AgeGateStatus.denied);
      c.back();
      expect(c.status, AgeGateStatus.asking);
      expect(store.value, isNull);
    });
  });

  group('BrewController', () {
    test('단계마다 할 일을 마쳐야 다음으로 갈 수 있습니다', () {
      final b = BrewController();
      b.next(); // 시작 → 1 곡식
      expect(b.step, 1);
      b.next();
      expect(b.step, 1, reason: '곡식을 고르기 전에는 못 넘어감');
      b.chooseGrain(Grain.millet);
      b.next();
      expect(b.step, 2);
      expect(b.canNext, isFalse);
      b.setHoldProgress(HoldKind.steam, 1);
      b.next();
      expect(b.step, 3);
      for (var i = 0; i < 5; i++) {
        b.sprinkle();
      }
      expect(b.sprinkles, BrewController.nurukTimes, reason: '세 번까지만');
      b.next();
      expect(b.step, 4);
    });

    test('증류: 조금 받아야 "그만 받기" 가 되고, 끝까지 받으면 저절로 멈춥니다', () {
      final b = BrewController()..step = 5;
      b.choosePath(BrewPath.distill);
      expect(b.canStopDistill, isFalse);
      b.setHoldProgress(HoldKind.distill, 0.05);
      expect(b.canStopDistill, isFalse);
      b.setHoldProgress(HoldKind.distill, 2 / 3);
      b.stopDistill();
      expect(b.distilled, isTrue);
      expect(b.canNext, isTrue);
      expect(b.resultAbv, 40);

      final c = BrewController()..step = 5;
      c.choosePath(BrewPath.distill);
      c.setHoldProgress(HoldKind.distill, 1);
      expect(c.distilled, isTrue);
    });

    test('약주: 다 가라앉히기 전에는 뜰 수 없습니다', () {
      final b = BrewController()..step = 5;
      b.choosePath(BrewPath.yakju);
      b.scoop();
      expect(b.scooped, isFalse);
      b.setHoldProgress(HoldKind.settle, 1);
      b.scoop();
      expect(b.processDone, isTrue);
    });

    test('탁주: 다섯 번 저으면 끝, 결과 도수는 원주의 0.45배', () {
      final b = BrewController()..step = 5;
      b.choosePath(BrewPath.takju);
      for (var i = 0; i < 5; i++) {
        b.stir();
      }
      expect(b.processDone, isTrue);
      expect(b.resultAbv, takjuAbv(b.baseAbv));
    });

    test('발효 날짜는 1~30일로 묶습니다. 처음부터 다시는 모든 값을 되돌립니다', () {
      final b = BrewController();
      b.setDays(99);
      expect(b.days, 30);
      b.setDays(0);
      expect(b.days, 1);
      b
        ..step = 6
        ..chooseGrain(Grain.rice)
        ..setName('나의 술')
        ..setHoldProgress(HoldKind.steam, 0.5);
      b.restart();
      expect(b.step, 0);
      expect(b.grain, isNull);
      expect(b.days, 7);
      expect(b.name, '');
      expect(b.progress[HoldKind.steam], 0);
    });
  });
}
