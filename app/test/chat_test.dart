// 안내 챗봇 "아라": 순수 계산 · 서버 호출 · 컨트롤러 · 채팅창 화면을 확인합니다. (웹 chat.test.ts · api.test.ts 와 같은 약속)
import 'dart:async';
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/chat.dart';
import 'package:jeju_hanbakwi/consent.dart';
import 'package:jeju_hanbakwi/controllers/chat_controller.dart';
import 'package:jeju_hanbakwi/i18n.dart';
import 'package:jeju_hanbakwi/my_brews.dart';
import 'package:jeju_hanbakwi/age_gate.dart';

import 'support.dart';

/// 답을 손으로 시킬 수 있는 서버(느린 답 · 새 대화 뒤 도착한 옛 답 시험용).
class SlowChatApi extends FakeApi {
  final List<Completer<String>> pending = [];

  @override
  Future<String> postChat(List<ChatMessage> messages, Lang lang) {
    chatCalls.add(messages);
    final c = Completer<String>();
    pending.add(c);
    return c.future;
  }
}

void main() {
  group('순수 계산 (lib/chat.dart)', () {
    test('errorKind: 429 너무 빠름, 503 준비 안 됨, 나머지는 실패', () {
      expect(errorKind(403), ChatErrorKind.consent);
      expect(errorKind(429), ChatErrorKind.busy);
      expect(errorKind(503), ChatErrorKind.notReady);
      expect(errorKind(502), ChatErrorKind.failed);
      expect(errorKind(500), ChatErrorKind.failed);
      expect(errorKind(null), ChatErrorKind.failed); // 서버가 꺼져 있는 경우
    });

    test('checkInput: 공백만이면 비었음, 앞뒤 공백은 떼고, 500자까지', () {
      expect(checkInput('  \n ').reason, 'empty');
      expect(checkInput('  고소리술이 뭐예요?  ').text, '고소리술이 뭐예요?');
      expect(checkInput('고⁠소⁠리 술').text, '고소리 술'); // 한글 줄바꿈 표시(U+2060)는 뺌
      expect(checkInput('가' * maxChars).ok, isTrue);
      expect(checkInput('가' * (maxChars + 1)).reason, 'tooLong');
    });

    test('withQuestion: 질문을 붙이고 원본은 그대로, 20개를 넘으면 오래된 것부터 버림', () {
      const history = [ChatMessage('assistant', '안녕하세요')];
      final next = withQuestion(history, '추천해 줘');
      expect(next.map((m) => m.content), ['안녕하세요', '추천해 줘']);
      expect(history, hasLength(1));

      final long = [for (var i = 0; i < 25; i++) ChatMessage(i.isEven ? 'user' : 'assistant', 'm$i')];
      final cut = withQuestion(long, '새 질문');
      expect(cut, hasLength(maxMessages));
      expect(cut.last.role, 'user');
      expect(cut.last.content, '새 질문');
      expect(cut.first.content, 'm6');
    });
  });

  group('ApiClient.postChat', () {
    test('언어와 대화를 POST /chat 으로 보내고 reply 를 돌려줍니다 (한글이 깨지지 않음)', () async {
      late http.Request seen;
      final api = ApiClient(
        baseUrl: 'http://x',
        client: MockClient((req) async {
          seen = req;
          return http.Response.bytes(utf8.encode(jsonEncode({'reply': '안녕하세요, 아라예요.'})), 200, headers: {'content-type': 'application/json; charset=utf-8'});
        }),
      );
      final reply = await api.postChat(const [ChatMessage('user', '고소리술이 뭐예요?')], Lang.en);
      expect(reply, '안녕하세요, 아라예요.');
      expect(seen.method, 'POST');
      expect(seen.url.toString(), 'http://x/chat');
      expect(jsonDecode(seen.body), {
        'lang': 'en',
        'consent': consentVersion, // 동의한 방침 버전도 함께
        'messages': [
          {'role': 'user', 'content': '고소리술이 뭐예요?'},
        ],
      });
    });

    test('오류 번호는 ApiException.statusCode 로 전해집니다', () async {
      final api = ApiClient(baseUrl: 'http://x', client: MockClient((_) async => http.Response('{}', 429)));
      await expectLater(
        api.postChat(const [ChatMessage('user', 'q')], Lang.ko),
        throwsA(isA<ApiException>().having((e) => e.statusCode, 'statusCode', 429)),
      );
    });

    test('서버에 닿지 못하면 statusCode 가 null', () async {
      final api = ApiClient(baseUrl: 'http://x', client: MockClient((_) async => throw http.ClientException('down')));
      await expectLater(
        api.postChat(const [ChatMessage('user', 'q')], Lang.ko),
        throwsA(isA<ApiException>().having((e) => e.statusCode, 'statusCode', isNull)),
      );
    });

    test('답 글이 비어 있으면 실패(502)로 봅니다', () async {
      final api = ApiClient(baseUrl: 'http://x', client: MockClient((_) async => http.Response('{}', 200)));
      await expectLater(
        api.postChat(const [ChatMessage('user', 'q')], Lang.ko),
        throwsA(isA<ApiException>().having((e) => e.statusCode, 'statusCode', 502)),
      );
    });
  });

  group('ChatController', () {
    test('질문 → 답: 대화에 둘 다 쌓이고 idle 로 돌아옵니다', () async {
      final api = FakeApi();
      final chat = ChatController(api: api);
      final future = chat.send('고소리술이 뭐예요?', Lang.ko);
      expect(chat.phase, ChatPhase.sending);
      await future;
      expect(chat.phase, ChatPhase.idle);
      expect(chat.messages.map((m) => '${m.role}:${m.content}'), ['user:고소리술이 뭐예요?', 'assistant:고소리술은 증류주예요.']);
    });

    test('이전 대화를 매번 함께 보내고, 언어도 함께 보냅니다', () async {
      final api = FakeApi();
      final chat = ChatController(api: api);
      await chat.send('안녕', Lang.ko);
      await chat.send('추천해 줘', Lang.zh);
      expect(api.chatCalls.last.map((m) => m.role), ['user', 'assistant', 'user']);
      expect(api.chatLangs, [Lang.ko, Lang.zh]);
    });

    test('오류 번호에 맞는 종류로 error 가 되고, retry 는 같은 질문을 다시 보냅니다', () async {
      final api = FakeApi()..chatStatus = 429;
      final chat = ChatController(api: api);
      await chat.send('q', Lang.ko);
      expect(chat.phase, ChatPhase.error);
      expect(chat.error, ChatErrorKind.busy);
      expect(chat.messages.single.content, 'q'); // 질문은 남아 있음

      api.chatStatus = null;
      await chat.retry(Lang.ko);
      expect(chat.phase, ChatPhase.idle);
      expect(chat.messages.map((m) => m.role), ['user', 'assistant']); // 질문이 두 번 쌓이지 않음
    });

    test('서버가 꺼져 있으면 failed', () async {
      final chat = ChatController(api: FakeApi()..chatOffline = true);
      await chat.send('q', Lang.ko);
      expect(chat.error, ChatErrorKind.failed);
    });

    test('서버가 403(동의 버전이 달라요)이면 대화를 비우고 동의를 다시 받게 알립니다', () async {
      final api = FakeApi();
      var asked = 0;
      final chat = ChatController(api: api, onConsentRequired: () => asked++);
      await chat.send('안녕', Lang.ko);
      api.chatStatus = 403;
      await chat.send('둘째', Lang.ko);
      expect(asked, 1);
      expect(chat.consentChanged, isTrue);
      expect(chat.messages, isEmpty);
      expect(chat.phase, ChatPhase.idle); // 오류 상자는 띄우지 않음
      chat.clearConsentChanged();
      expect(chat.consentChanged, isFalse);
    });

    test('새 대화로 바꾼 뒤 늦게 온 옛 답은 버립니다', () async {
      final api = SlowChatApi();
      final chat = ChatController(api: api);
      final old = chat.send('옛 질문', Lang.ko);
      chat.reset();
      expect(chat.messages, isEmpty);
      api.pending.single.complete('옛 답');
      await old;
      expect(chat.messages, isEmpty);
      expect(chat.phase, ChatPhase.idle);
    });

    test('화면이 닫힌 뒤 도착한 답은 오류 없이 버립니다', () async {
      final api = SlowChatApi();
      final chat = ChatController(api: api);
      final future = chat.send('q', Lang.ko);
      chat.dispose();
      api.pending.single.complete('답');
      await future; // 던지지 않으면 통과
    });
  });

  group('채팅창 화면', () {
    final dicts = loadTestDicts();
    final confirmed = '${DateTime.now().millisecondsSinceEpoch - 1000}';
    final agreedRecord = makeConsent(DateTime.now().millisecondsSinceEpoch); // 이미 동의한 기기

    Future<void> pumpApp(WidgetTester tester, FakeApi api, {Lang lang = Lang.ko}) async {
      tester.view.physicalSize = const Size(1080, 2340);
      tester.view.devicePixelRatio = 3;
      addTearDown(tester.view.reset);
      await tester.pumpWidget(
        BreweryApp(
          api: api,
          dicts: dicts,
          ageStore: MemoryAgeStore(confirmed),
          myBrewsStore: MemoryMyBrewsStore(),
          consentStore: MemoryConsentStore(agreedRecord),
          initialLang: lang,
        ),
      );
      await tester.pump(const Duration(milliseconds: 300));
    }

    Future<void> openChat(WidgetTester tester, Lang lang) async {
      await tester.tap(find.bySemanticsLabel(dicts[lang]!.text('chat.open')));
      await tester.pumpAndSettle(); // 바닥 시트가 다 올라올 때까지
    }

    testWidgets('버튼을 누르면 인사말과 추천 질문이 보이고, 추천 질문을 누르면 답이 옵니다', (tester) async {
      final api = FakeApi();
      await pumpApp(tester, api);
      final ko = dicts[Lang.ko]!;
      expect(find.text(ko.text('chat.greeting')), findsNothing);

      await openChat(tester, Lang.ko);
      expect(find.text(ko.text('chat.greeting')), findsOneWidget);
      final first = ko.texts('chat.suggestions').first;
      await tester.tap(find.text(first));
      await tester.pump(const Duration(milliseconds: 600));

      expect(api.chatCalls.single.single.content, '고소리술이 뭐예요?'); // 줄바꿈용 보이지 않는 표시는 서버에 보내지 않음
      expect(find.text('고소리술은 증류주예요.'), findsOneWidget);
      expect(find.text('고소리술이 뭐예요?'), findsOneWidget); // 내 말풍선(추천 질문 버튼은 사라짐)
    });

    testWidgets('직접 쓴 질문을 보내면 입력칸이 비워집니다', (tester) async {
      final api = FakeApi();
      await pumpApp(tester, api);
      await openChat(tester, Lang.ko);
      await tester.enterText(find.byType(TextField), '  체험은 어떤 게 있어요?  ');
      await tester.tap(find.text(dicts[Lang.ko]!.text('chat.send')));
      await tester.pump(const Duration(milliseconds: 600));
      expect(api.chatCalls.single.single.content, '체험은 어떤 게 있어요?');
      expect(tester.widget<TextField>(find.byType(TextField)).controller!.text, isEmpty);
    });

    testWidgets('500자가 넘으면 보내지 않고 안내합니다', (tester) async {
      final api = FakeApi();
      await pumpApp(tester, api);
      await openChat(tester, Lang.ko);
      await tester.enterText(find.byType(TextField), '가' * (maxChars + 1));
      await tester.tap(find.text(dicts[Lang.ko]!.text('chat.send')));
      await tester.pump(const Duration(milliseconds: 300));
      expect(api.chatCalls, isEmpty);
      expect(find.text(dicts[Lang.ko]!.text('chat.errors.tooLong')), findsOneWidget);
    });

    testWidgets('키가 없는 서버(503)면 "아직 쉬고 있어요" 만 보이고 다시 시도 버튼은 없습니다', (tester) async {
      final api = FakeApi()..chatStatus = 503;
      await pumpApp(tester, api);
      await openChat(tester, Lang.ko);
      await tester.tap(find.text(dicts[Lang.ko]!.texts('chat.suggestions').first));
      await tester.pump(const Duration(milliseconds: 600));
      expect(find.text(dicts[Lang.ko]!.text('chat.errors.notReady')), findsOneWidget);
      expect(find.text(dicts[Lang.ko]!.text('chat.retry')), findsNothing);
    });

    testWidgets('서버가 꺼져 있으면 오류와 "다시 시도", 눌러서 되살아납니다', (tester) async {
      final api = FakeApi()..chatOffline = true;
      await pumpApp(tester, api);
      await openChat(tester, Lang.ko);
      await tester.tap(find.text(dicts[Lang.ko]!.texts('chat.suggestions').first));
      await tester.pump(const Duration(milliseconds: 600));
      expect(find.text(dicts[Lang.ko]!.text('chat.errors.failed')), findsOneWidget);

      api.chatOffline = false;
      await tester.tap(find.text(dicts[Lang.ko]!.text('chat.retry')));
      await tester.pump(const Duration(milliseconds: 600));
      expect(find.text('고소리술은 증류주예요.'), findsOneWidget);
      expect(find.text(dicts[Lang.ko]!.text('chat.errors.failed')), findsNothing);
    });

    testWidgets('영어 화면에서는 영어 글과 영어 언어 코드로 묻습니다', (tester) async {
      final api = FakeApi();
      await pumpApp(tester, api, lang: Lang.en);
      final en = dicts[Lang.en]!;
      await openChat(tester, Lang.en);
      expect(find.text(en.text('chat.greeting')), findsOneWidget);
      await tester.tap(find.text(en.texts('chat.suggestions').first));
      await tester.pump(const Duration(milliseconds: 600));
      expect(api.chatLangs.single, Lang.en);
    });

    testWidgets('"새 대화" 를 누르면 대화가 지워지고 추천 질문이 다시 나옵니다', (tester) async {
      final api = FakeApi();
      await pumpApp(tester, api);
      final ko = dicts[Lang.ko]!;
      await openChat(tester, Lang.ko);
      await tester.tap(find.text(ko.texts('chat.suggestions').first));
      await tester.pump(const Duration(milliseconds: 600));
      await tester.tap(find.text(ko.text('chat.reset')));
      await tester.pump(const Duration(milliseconds: 300));
      expect(find.text('고소리술은 증류주예요.'), findsNothing);
      expect(find.text(ko.texts('chat.suggestions').first), findsOneWidget);
    });
  });
}
