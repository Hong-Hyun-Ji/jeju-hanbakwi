// 챗봇 동의: 기록 계산 · 컨트롤러 · 동의 안내 화면 · 처리방침 화면. (웹 consent.test.ts · 동의 화면 확인과 같은 약속)
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/age_gate.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/brand.dart';
import 'package:jeju_hanbakwi/consent.dart';
import 'package:jeju_hanbakwi/controllers/consent_controller.dart';
import 'package:jeju_hanbakwi/i18n.dart';
import 'package:jeju_hanbakwi/my_brews.dart';

import 'support.dart';

void main() {
  group('동의 기록 계산 (lib/consent.dart)', () {
    test('방금 만든 기록은 유효합니다', () => expect(isConsentValid(makeConsent(1000)), isTrue));

    test('없거나 비었으면 동의하지 않은 것입니다', () {
      expect(isConsentValid(null), isFalse);
      expect(isConsentValid(''), isFalse);
    });

    test('깨진 글 · 모양이 다른 값은 동의로 치지 않습니다', () {
      for (final bad in ['abc', '{', 'null', '123', '[]', '{}', '{"version":1}']) {
        expect(isConsentValid(bad), isFalse, reason: bad);
      }
    });

    test('옛 방침 버전에 대한 동의는 무효입니다(다시 동의 받기)', () {
      expect(isConsentValid('{"version":"2000-01-01","at":1}'), isFalse);
    });
  });

  group('ChatConsentController', () {
    test('저장소가 비었으면 동의 안 함, 동의하면 기록하고 다시 읽어도 유지됩니다', () async {
      final store = MemoryConsentStore();
      final c = ChatConsentController(store, now: () => 42);
      await c.load();
      expect(c.agreed, isFalse);
      await c.agree();
      expect(c.agreed, isTrue);
      expect(isConsentValid(store.value), isTrue);

      final again = ChatConsentController(store);
      await again.load();
      expect(again.agreed, isTrue);
    });

    test('철회하면 기록이 지워지고, 지울 동의가 있었는지 알려 줍니다', () async {
      final store = MemoryConsentStore(makeConsent(1));
      final c = ChatConsentController(store);
      await c.load();
      expect(await c.withdraw(), isTrue);
      expect(c.agreed, isFalse);
      expect(store.value, isNull);
      expect(await c.withdraw(), isFalse); // 이미 철회함
    });
  });

  group('동의 안내 · 처리방침 화면', () {
    final dicts = loadTestDicts();
    final confirmed = '${DateTime.now().millisecondsSinceEpoch - 1000}';
    final ko = dicts[Lang.ko]!;

    Future<MemoryConsentStore> pumpApp(WidgetTester tester, FakeApi api, {String? record, Lang lang = Lang.ko}) async {
      tester.view.physicalSize = const Size(1080, 2340);
      tester.view.devicePixelRatio = 3;
      addTearDown(tester.view.reset);
      final store = MemoryConsentStore(record);
      await tester.pumpWidget(
        BreweryApp(
          api: api,
          dicts: dicts,
          ageStore: MemoryAgeStore(confirmed),
          myBrewsStore: MemoryMyBrewsStore(),
          consentStore: store,
          initialLang: lang,
        ),
      );
      await tester.pump(const Duration(milliseconds: 300));
      return store;
    }

    Future<void> openChat(WidgetTester tester) async {
      await tester.tap(find.bySemanticsLabel(ko.text('chat.open')));
      await tester.pumpAndSettle();
    }

    FilledButton startButton(WidgetTester tester) =>
        tester.widget<FilledButton>(find.ancestor(of: find.text(ko.text('chat.consent.start')), matching: find.byType(FilledButton)));

    testWidgets('동의 전에는 안내만 보이고 입력칸이 없으며, 체크해야 시작 버튼이 켜집니다', (tester) async {
      final api = FakeApi();
      await pumpApp(tester, api);
      await openChat(tester);
      expect(find.text(ko.text('chat.consent.title')), findsOneWidget);
      expect(find.byType(TextField), findsNothing);
      expect(startButton(tester).onPressed, isNull);

      await tester.tap(find.byType(Checkbox));
      await tester.pump();
      expect(startButton(tester).onPressed, isNotNull);
    });

    testWidgets('동의하고 시작하면 입력칸이 열리고 기록이 남습니다', (tester) async {
      final api = FakeApi();
      final store = await pumpApp(tester, api);
      await openChat(tester);
      await tester.tap(find.byType(Checkbox));
      await tester.pump();
      await tester.tap(find.text(ko.text('chat.consent.start')));
      await tester.pumpAndSettle();
      expect(find.byType(TextField), findsOneWidget);
      expect(isConsentValid(store.value), isTrue);
    });

    testWidgets('이미 동의한 기기는 바로 채팅창이 열립니다', (tester) async {
      await pumpApp(tester, FakeApi(), record: makeConsent(1));
      await openChat(tester);
      expect(find.byType(TextField), findsOneWidget);
      expect(find.text(ko.text('chat.consent.title')), findsNothing);
    });

    testWidgets('서버가 403 이면 동의 기록을 지우고 "동의 내용이 바뀌었어요" 와 함께 안내를 다시 보여 줍니다', (tester) async {
      final api = FakeApi();
      final store = await pumpApp(tester, api, record: makeConsent(1));
      await openChat(tester);
      api.chatStatus = 403;
      await tester.tap(find.text(ko.texts('chat.suggestions').first));
      await tester.pump(const Duration(milliseconds: 600));
      await tester.pumpAndSettle();
      expect(store.value, isNull);
      expect(find.text(ko.text('chat.errors.consent')), findsOneWidget);
      expect(find.text(ko.text('chat.consent.title')), findsOneWidget);
      expect(find.byType(TextField), findsNothing);

      // 다시 동의하면 문구가 사라지고 입력칸이 열립니다.
      await tester.tap(find.byType(Checkbox));
      await tester.pump();
      await tester.tap(find.text(ko.text('chat.consent.start')));
      await tester.pumpAndSettle();
      expect(find.text(ko.text('chat.errors.consent')), findsNothing);
      expect(find.byType(TextField), findsOneWidget);
    });

    testWidgets('[동의하지 않음] 은 창만 닫습니다', (tester) async {
      await pumpApp(tester, FakeApi());
      await openChat(tester);
      await tester.tap(find.text(ko.text('chat.consent.decline')));
      await tester.pumpAndSettle();
      expect(find.text(ko.text('chat.consent.title')), findsNothing);
      expect(find.bySemanticsLabel(ko.text('chat.open')), findsOneWidget); // 앱은 그대로
    });

    testWidgets('[동의 철회] 는 기록과 지금 대화를 지우고 다시 동의 안내를 보여 줍니다', (tester) async {
      final api = FakeApi();
      final store = await pumpApp(tester, api, record: makeConsent(1));
      await openChat(tester);
      await tester.tap(find.text(ko.texts('chat.suggestions').first));
      await tester.pump(const Duration(milliseconds: 600));
      expect(find.text('고소리술은 증류주예요.'), findsOneWidget);

      await tester.tap(find.text(ko.text('chat.consent.withdraw')));
      await tester.pumpAndSettle();
      expect(store.value, isNull);
      expect(find.text(ko.text('chat.consent.title')), findsOneWidget);
      expect(find.text('고소리술은 증류주예요.'), findsNothing);
    });

    testWidgets('처리방침 화면: 항목과 연락처가 보이고, 철회 버튼이 같은 기록을 지웁니다', (tester) async {
      final store = await pumpApp(tester, FakeApi(), record: makeConsent(1));
      await openChat(tester);
      await tester.tap(find.text(ko.text('chat.consent.policy')));
      await tester.pumpAndSettle();

      expect(find.text(ko.text('privacy.title')), findsOneWidget);
      expect(find.textContaining(Brand.phone), findsOneWidget); // {phone} 이 실제 번호로 바뀜
      expect(find.textContaining('{phone}'), findsNothing);

      final withdraw = find.text(ko.text('privacy.withdrawButton'));
      await tester.ensureVisible(withdraw);
      await tester.tap(withdraw);
      await tester.pumpAndSettle();
      expect(find.text(ko.text('privacy.withdrawDone')), findsOneWidget);
      expect(store.value, isNull);
    });
  });
}
