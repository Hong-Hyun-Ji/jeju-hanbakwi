import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/age_gate.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/app_scope.dart';
import 'package:jeju_hanbakwi/brew_sim.dart';
import 'package:jeju_hanbakwi/consent.dart';
import 'package:jeju_hanbakwi/controllers/consent_controller.dart';
import 'package:jeju_hanbakwi/controllers/my_brews_controller.dart';
import 'package:jeju_hanbakwi/i18n.dart';
import 'package:jeju_hanbakwi/models/liquor.dart';
import 'package:jeju_hanbakwi/my_brews.dart';
import 'package:jeju_hanbakwi/screens/brew_screen.dart';
import 'package:jeju_hanbakwi/screens/my_brews_screen.dart';
import 'package:jeju_hanbakwi/theme.dart';

import 'support.dart';

/// 화면 시험 — 가짜 서버(FakeApi)와 메모리 저장소로 실제 화면을 그려 눌러 봅니다. 휴대폰 폭(360)입니다.
/// 위 막대(AppBar) 안의 글만 찾습니다. 회사 이름은 본문 표에도 나와서 구분합니다.
Finder _inAppBar(String text) => find.descendant(of: find.byType(AppBar), matching: find.text(noJoin(text)));

void main() {
  final dicts = loadTestDicts();
  final ko = dicts[Lang.ko]!;
  final confirmed = '${DateTime.now().millisecondsSinceEpoch - 1000}';

  void phone(WidgetTester tester) {
    tester.view.physicalSize = const Size(1080, 2340);
    tester.view.devicePixelRatio = 3;
    addTearDown(tester.view.reset);
    // 움직임 줄이기를 켜 둡니다. 고소리 단면처럼 계속 움직이는 그림이 있으면 pumpAndSettle 이 끝나지 않아서입니다.
    // (움직이는 모습 자체는 gosori_test.dart · tap_gosori_test.dart 에서 따로 확인)
    tester.platformDispatcher.accessibilityFeaturesTestValue = const FakeAccessibilityFeatures(disableAnimations: true);
    addTearDown(tester.platformDispatcher.clearAccessibilityFeaturesTestValue);
  }

  Future<void> pumpApp(WidgetTester tester, {FakeApi? api, AgeStore? store, Lang lang = Lang.ko}) async {
    phone(tester);
    await tester.pumpWidget(
      BreweryApp(
        api: api ?? FakeApi(),
        dicts: dicts,
        ageStore: store ?? MemoryAgeStore(confirmed),
        myBrewsStore: MemoryMyBrewsStore(),
        consentStore: MemoryConsentStore(),
        initialLang: lang,
      ),
    );
    await tester.pumpAndSettle();
  }

  group('나이 확인', () {
    testWidgets('처음이면 묻고, "예" 를 누르면 소개 화면이 나옵니다', (tester) async {
      final store = MemoryAgeStore();
      await pumpApp(tester, store: store);
      expect(find.text(ko.text('ageGate.title')), findsOneWidget);
      expect(_inAppBar(ko.text('brand.full')), findsNothing);

      await tester.tap(find.text(ko.text('ageGate.yes')));
      await tester.pumpAndSettle();
      expect(_inAppBar(ko.text('brand.full')), findsOneWidget);
      expect(store.value, isNotNull, reason: '30일 동안 다시 묻지 않도록 적어 둠');
    });

    testWidgets('"아니요" → 이용 불가 안내 → "다시 선택하기"', (tester) async {
      await pumpApp(tester, store: MemoryAgeStore());
      await tester.tap(find.text(ko.text('ageGate.no')));
      await tester.pumpAndSettle();
      expect(find.text(ko.text('ageGate.deniedTitle')), findsOneWidget);
      await tester.tap(find.text(ko.text('ageGate.back')));
      await tester.pumpAndSettle();
      expect(find.text(ko.text('ageGate.title')), findsOneWidget);
    });

    testWidgets('나이 확인 창에서도 언어를 바꿀 수 있습니다', (tester) async {
      await pumpApp(tester, store: MemoryAgeStore());
      await tester.tap(find.text('EN'));
      await tester.pumpAndSettle();
      expect(find.text(dicts[Lang.en]!.text('ageGate.title')), findsOneWidget);
    });
  });

  // 세 언어 모두 맨 위부터 맨 아래까지 내려 보며 모든 구역이 오류 없이 그려지는지 봅니다.
  // (글 사전에 없는 경로를 쓰면 여기서 오류가 납니다)
  for (final lang in Lang.values) {
    testWidgets('${lang.name}: 모든 구역이 그려지고 맨 아래 바닥글까지 내려갑니다', (tester) async {
      await pumpApp(tester, lang: lang);
      final t = dicts[lang]!;
      expect(_inAppBar(t.text('brand.full')), findsOneWidget);
      await tester.scrollUntilVisible(find.text(t.text('brand.notice')), 600, scrollable: find.byType(Scrollable).last, maxScrolls: 200);
      expect(find.text(t.text('brand.notice')), findsOneWidget);
      expect(tester.takeException(), isNull);
    });
  }

  testWidgets('언어 버튼을 누르면 화면 글이 바로 바뀝니다', (tester) async {
    await pumpApp(tester);
    await tester.tap(find.text('中文'));
    await tester.pumpAndSettle();
    expect(_inAppBar(dicts[Lang.zh]!.text('brand.full')), findsOneWidget);
  });

  testWidgets('위 메뉴 "도감" 을 누르면 도감으로 내려가 서버에서 받은 술 카드가 보입니다', (tester) async {
    await pumpApp(tester);
    final navLabel = ko.items('nav').firstWhere((n) => n['id'] == 'liquors')['label'] as String;
    await tester.tap(find.text(navLabel).first);
    await tester.pumpAndSettle();
    await tester.scrollUntilVisible(find.text('고소리술'), 300, scrollable: find.byType(Scrollable).last);
    expect(find.text('고소리술'), findsWidgets);
  });

  testWidgets('위 메뉴 "회사" 를 누르면 내려간 뒤 바로 "회사" 가 지금 보는 구역으로 표시됩니다', (tester) async {
    await pumpApp(tester);
    // 실제 휴대폰처럼 위에 상태 표시줄(30)을 둡니다. 이것이 있어야 위 막대 아래가 화면 맨 위에서 120 보다 아래로 내려가,
    // "화면 맨 위 + 120" 을 기준으로 삼던 옛 코드에서 점이 늦게 붙던 문제가 드러납니다.
    tester.view.padding = const FakeViewPadding(top: 90);
    await tester.pumpAndSettle();
    final label = ko.items('nav').firstWhere((n) => n['id'] == 'company')['label'] as String;
    final item = find.descendant(of: find.byType(AppBar), matching: find.text(label));
    Color? colorOf() => tester.widget<Text>(item).style?.color;
    expect(colorOf(), AppColors.muted);
    // 360 폭에서는 메뉴 8개가 다 안 들어가 '회사' 가 오른쪽 밖에 있으므로 먼저 메뉴를 밀어 둡니다.
    await tester.ensureVisible(item);
    await tester.pumpAndSettle();
    await tester.tap(item);
    await tester.pumpAndSettle();
    expect(colorOf(), AppColors.ink);

    // 맨 끝 '문의' 는 화면 맨 위까지 못 올라오지만, 끝까지 내려가면 '문의' 에 표시됩니다.
    final contactLabel = ko.items('nav').last['label'] as String;
    final contact = find.descendant(of: find.byType(AppBar), matching: find.text(contactLabel));
    await tester.ensureVisible(contact);
    await tester.pumpAndSettle();
    await tester.tap(contact);
    await tester.pumpAndSettle();
    expect(tester.widget<Text>(contact).style?.color, AppColors.ink);
  });

  testWidgets('제주 술 이야기의 "○○ 보러 가기" 는 도감 종류를 바꿉니다', (tester) async {
    final api = FakeApi(
      items: [
        Liquor.fromJson(liquorJson(id: 1, name: '고소리술', type: '증류주')),
        Liquor.fromJson(liquorJson(id: 2, name: '오메기술', type: '약주')),
      ],
    );
    await pumpApp(tester, api: api);
    // 둘째 장(오메기떡)의 종류는 약주입니다.
    final chapter = ko.items('liquorStory.chapters')[1];
    await tester.scrollUntilVisible(find.text(chapter['short'] as String), 400, scrollable: find.byType(Scrollable).last);
    await tester.tap(find.text(chapter['short'] as String));
    await tester.pumpAndSettle();
    final explore = '${ko.fill('liquorStory.explore', [ko.text('liquor.types.약주')])} ↓';
    await tester.scrollUntilVisible(find.text(explore), 200, scrollable: find.byType(Scrollable).last);
    await tester.tap(find.text(explore));
    await tester.pumpAndSettle();
    expect(api.calls.last, '약주');
  });

  testWidgets('서버가 꺼져 있어도 화면은 죽지 않고 오류 안내와 다시 시도를 보여 줍니다', (tester) async {
    final api = FakeApi(fail: true);
    await pumpApp(tester, api: api);
    await tester.scrollUntilVisible(
      find.text(ko.text('liquor.errorTitle')),
      600,
      scrollable: find.byType(Scrollable).last,
      maxScrolls: 200,
    );
    expect(find.text(ko.text('liquor.retry')), findsOneWidget);

    api.fail = false;
    await tester.tap(find.text(ko.text('liquor.retry')));
    await tester.pumpAndSettle();
    expect(find.text(ko.text('liquor.errorTitle')), findsNothing);
  });

  testWidgets('표지의 [체험 프로그램 보기] 를 누르면 체험 프로그램으로 내려갑니다', (tester) async {
    await pumpApp(tester);
    final first = ko.items('program.items').first['name'] as String;
    expect(find.text(first).hitTestable(), findsNothing);
    await tester.tap(find.text(noJoin(ko.text('brand.heroCta'))));
    await tester.pumpAndSettle();
    expect(find.text(first).hitTestable(), findsWidgets);
  });

  testWidgets('찾아가는 양조장의 "클래스 보기" 는 그 체험 프로그램을 엽니다', (tester) async {
    await pumpApp(tester);
    final more = '${ko.text('experience.more')} →';
    await tester.scrollUntilVisible(find.text(more).first, 600, scrollable: find.byType(Scrollable).last, maxScrolls: 200);
    await tester.tap(find.text(more).at(1)); // 스토리지 줄 → 3번째 프로그램(오크통 스토리지)
    await tester.pumpAndSettle();
    final storage = ko.items('program.items')[2];
    // 버튼과 펼친 내용 제목에 같은 이름이 보입니다.
    expect(find.text(storage['name'] as String), findsNWidgets(2));
    expect(find.text(storage['summary'] as String), findsOneWidget);
  });

  group('술 빚기 체험', () {
    Future<void> pumpBrew(WidgetTester tester, {MemoryMyBrewsStore? store, Widget home = const BrewScreen()}) async {
      phone(tester);
      final myBrews = MyBrewsController(store ?? MemoryMyBrewsStore())..load();
      addTearDown(myBrews.dispose);
      final consent = ChatConsentController(MemoryConsentStore());
      addTearDown(consent.dispose);
      await tester.pumpWidget(
        AppScope(
          api: FakeApi(),
          dicts: dicts,
          myBrews: myBrews,
          consent: consent,
          lang: ValueNotifier(Lang.ko),
          child: MaterialApp(theme: buildTheme(), home: home),
        ),
      );
      await tester.pumpAndSettle();
    }

    // 술독 거품처럼 계속 움직이는 그림이 있으면 pumpAndSettle 이 끝나지 않아, 여기서는 pump 로 시간을 넘깁니다.
    Future<void> tapText(WidgetTester tester, String text) async {
      final f = find.text(text).last;
      await tester.ensureVisible(f);
      await tester.pump();
      await tester.tap(f);
      await tester.pump(const Duration(milliseconds: 400));
    }

    Future<void> hold(WidgetTester tester, String labelStart, Duration time) async {
      final f = find.textContaining(labelStart).last;
      await tester.ensureVisible(f);
      await tester.pump();
      final gesture = await tester.startGesture(tester.getCenter(f));
      for (var waited = Duration.zero; waited < time; waited += const Duration(milliseconds: 100)) {
        await tester.pump(const Duration(milliseconds: 100));
      }
      await gesture.up();
      await tester.pump(const Duration(milliseconds: 400));
    }

    testWidgets('차조 → 삶기 → 누룩 → 발효 → 고소리 → 오크통 → 완성까지', (tester) async {
      await pumpBrew(tester);
      final next = '${ko.text('brew.next')} →';

      await tapText(tester, '${ko.text('brew.start')} →');
      await tapText(tester, ko.text('brew.grain.items.millet.name'));
      expect(find.text('✓ ${ko.text('brew.grain.added')}'), findsOneWidget);
      await tapText(tester, next);

      await hold(tester, ko.text('brew.steam.holdMillet'), const Duration(milliseconds: 2800));
      expect(find.text('✓ ${ko.text('brew.steam.done')}'), findsOneWidget);
      await tapText(tester, next);

      for (var i = 0; i < 3; i++) {
        await tapText(tester, '${ko.text('brew.nuruk.button')} ($i/3)');
      }
      await tapText(tester, next);
      await tapText(tester, next); // 발효: 7일 · 알맞게 그대로

      await tapText(tester, ko.text('brew.path.items.distill.name'));
      await hold(tester, ko.text('brew.distill.heat'), const Duration(milliseconds: 3000));
      await tapText(tester, ko.text('brew.distill.stop'));
      await tapText(tester, next);

      await tapText(tester, ko.text('brew.age.items.oak.name'));
      await tapText(tester, next);
      await tester.pumpAndSettle();

      expect(find.text(ko.text('brew.result.title')), findsOneWidget);
      expect(find.text('고소리술'), findsOneWidget, reason: '차조 + 증류 → 비슷한 술에 고소리술');
      expect(tester.takeException(), isNull);

      await tapText(tester, '↻ ${ko.text('brew.result.again')}');
      await tester.pumpAndSettle();
      expect(find.text(ko.text('brew.title')), findsOneWidget);
    });

    // 끝까지 가는 짧은 길: 쌀 → 찌기 → 누룩 → 발효 → 탁주(다섯 번 젓기) → 숙성 없이 → 완성
    Future<void> brewTakju(WidgetTester tester) async {
      final next = '${ko.text('brew.next')} →';
      await tapText(tester, '${ko.text('brew.start')} →');
      await tapText(tester, ko.text('brew.grain.items.rice.name'));
      await tapText(tester, next);
      await hold(tester, ko.text('brew.steam.hold'), const Duration(milliseconds: 2800));
      await tapText(tester, next);
      for (var i = 0; i < 3; i++) {
        await tapText(tester, '${ko.text('brew.nuruk.button')} ($i/3)');
      }
      await tapText(tester, next);
      await tapText(tester, next);
      await tapText(tester, ko.text('brew.path.items.takju.name'));
      for (var i = 0; i < 5; i++) {
        await tapText(tester, '${ko.text('brew.takju.button')} ($i/5)');
      }
      await tapText(tester, next);
      await tapText(tester, ko.text('brew.age.items.none.name'));
      await tapText(tester, next);
      await tester.pumpAndSettle();
    }

    testWidgets('완성한 술을 나의 도감에 담고, 도감에서 보고, 지웁니다', (tester) async {
      final store = MemoryMyBrewsStore();
      await pumpBrew(tester, store: store);
      await brewTakju(tester);
      expect(find.text(ko.text('brew.result.title')), findsOneWidget);

      await tapText(tester, '+ ${ko.text('my.save')}');
      await tester.pumpAndSettle();
      final saved = parseMyBrews(store.value);
      expect(saved, hasLength(1));
      expect(saved.single.path, BrewPath.takju);
      expect(saved.single.ml, isNull, reason: '탁주는 받은 양이 없음');
      expect(saved.single.name, ko.text('brew.result.defaultName'), reason: '이름을 비워 두면 기본 이름');

      // 담으면 버튼이 "보기" 로 바뀝니다 → 나의 도감 화면
      await tapText(tester, '✓ ${ko.text('my.saved')}$dot${ko.text('my.view')} →');
      await tester.pumpAndSettle();
      expect(find.byType(MyBrewsScreen), findsOneWidget);
      expect(find.textContaining(ko.fill('my.count', [1]), findRichText: true), findsOneWidget);

      // 지우기는 한 번 더 묻고, 지우면 비었음 상태
      await tapText(tester, ko.text('my.remove'));
      expect(find.text(ko.text('my.removeAsk')), findsOneWidget);
      await tapText(tester, ko.text('my.yes'));
      await tester.pumpAndSettle();
      expect(find.text(ko.text('my.empty')), findsOneWidget);
      expect(parseMyBrews(store.value), isEmpty);

      // "체험하기" → 새 체험 화면을 쌓지 않고 돌아가 처음부터
      await tapText(tester, '${ko.text('my.emptyCta')} →');
      await tester.pumpAndSettle();
      expect(find.byType(MyBrewsScreen), findsNothing);
      expect(find.byType(BrewScreen), findsOneWidget);
      expect(find.text(ko.text('brew.title')), findsOneWidget);
      expect(tester.takeException(), isNull);
    });

    testWidgets('저장에 실패하면 오류 문구를 보이고 담기 버튼은 그대로', (tester) async {
      final store = MemoryMyBrewsStore()..failWrites = true;
      await pumpBrew(tester, store: store);
      await brewTakju(tester);
      await tapText(tester, '+ ${ko.text('my.save')}');
      await tester.pumpAndSettle();
      expect(find.text(ko.text('my.saveErrorApp')), findsOneWidget);
      expect(find.text('+ ${ko.text('my.save')}'), findsOneWidget);
    });

    testWidgets('나의 도감: 비었으면 체험하러 가기', (tester) async {
      await pumpBrew(tester, home: const MyBrewsScreen());
      expect(find.text(ko.text('my.empty')), findsOneWidget);
      expect(find.text('${ko.text('my.emptyCta')} →'), findsOneWidget);
      expect(find.text(ko.text('my.noteApp')), findsOneWidget);
    });

    testWidgets('나의 도감: 저장된 술을 카드로, 깨진 항목은 버림', (tester) async {
      final one = makeBrew(
        name: '우리술',
        defaultName: '-',
        grain: Grain.barley,
        temp: Temp.hot,
        days: 12,
        path: BrewPath.distill,
        vessel: Vessel.oak,
        abv: 41.5,
        ml: 320,
        sour: true,
        now: DateTime(2026, 12, 2).millisecondsSinceEpoch,
        id: 'a',
      );
      final good = encodeMyBrews([one]);
      final raw = '${good.substring(0, good.length - 1)},{"id":"broken"}]';
      await pumpBrew(tester, store: MemoryMyBrewsStore(raw), home: const MyBrewsScreen());
      expect(find.text('우리술'), findsOneWidget);
      expect(find.text('2026.12.02'), findsOneWidget);
      expect(find.text('320ml'), findsOneWidget);
      expect(find.text(ko.text('brew.result.sour')), findsOneWidget);
      expect(find.textContaining(ko.fill('my.count', [1]), findRichText: true), findsOneWidget);
      expect(tester.takeException(), isNull);
    });

    testWidgets('할 일을 마치기 전에는 "다음" 이 꺼져 있습니다', (tester) async {
      await pumpBrew(tester);
      await tapText(tester, '${ko.text('brew.start')} →');
      final button = tester.widget<FilledButton>(find.widgetWithText(FilledButton, '${ko.text('brew.next')} →'));
      expect(button.onPressed, isNull);
    });
  });
}
