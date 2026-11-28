import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/auth/auth_service.dart';
import 'package:jeju_hanbakwi/models/topic.dart';

import 'support.dart';

/// 폰 크기 화면에 앱을 띄우고 "기업 주제" 탭을 엽니다.
Future<void> openTopicsTab(WidgetTester tester, FakeApi api) async {
  tester.view.physicalSize = const Size(400, 1400);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.reset);
  _ignoreMapAttributionOverflow();
  await tester.pumpWidget(JejuApp(api: api, auth: AuthService.disabled()));
  await tester.pumpAndSettle();
  await tester.tap(find.text('기업 주제'));
  await tester.pumpAndSettle();
}

/// 테스트 글꼴은 글자가 아주 넓어서, 지도 아래의 저작권 표시(flutter_map 위젯)가 "넘친다"고 알립니다.
/// 실제 글꼴에서 넘치는지는 화면에서 따로 봐야 합니다. 여기서는 "넘친다"는 알림만 무시합니다(다른 오류는 그대로 실패).
void _ignoreMapAttributionOverflow() {
  final original = FlutterError.onError;
  FlutterError.onError = (details) {
    if (details.exception.toString().contains('overflowed')) return;
    original?.call(details);
  };
  addTearDown(() => FlutterError.onError = original);
}

/// 카드를 눌러 해당 화면으로 들어갑니다.
Future<void> openCard(WidgetTester tester, String title) async {
  await tester.tap(find.text(title));
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('기업 주제 탭: 카드 3장이 보이고, 내 여행 탭은 그 다음(5번째)에 있다', (tester) async {
    await openTopicsTab(tester, FakeApi());

    for (final company in ['트윈쉽스', '함께공', '탐라아라길']) {
      expect(find.text(company), findsOneWidget);
    }
    expect(find.text('coast 샘플 기능'), findsOneWidget);
    expect(find.text('내 여행'), findsOneWidget);
  });

  testWidgets('기업 주제 탭: 서버 오류면 다시 시도 단추가 나온다', (tester) async {
    await openTopicsTab(tester, _FailingTopicsApi());
    expect(find.text('다시 시도'), findsOneWidget);
  });

  testWidgets('트윈쉽스: 다음 단추로 넘어가고, 구간 칩으로 거른다', (tester) async {
    await openTopicsTab(tester, FakeApi());
    await openCard(tester, 'coast 샘플 기능');

    expect(find.text('1 / 3'), findsOneWidget);
    await tester.tap(find.byTooltip('다음'));
    await tester.pump();
    expect(find.text('2 / 3'), findsOneWidget);

    await tester.tap(find.text('동쪽 1'));
    await tester.pump();
    expect(find.text('1 / 1'), findsOneWidget);
  });

  testWidgets('트윈쉽스: 자동 넘김은 4초마다 넘기고, 화면을 떠나면 타이머가 멈춘다', (tester) async {
    await openTopicsTab(tester, FakeApi());
    await openCard(tester, 'coast 샘플 기능');

    await tester.tap(find.text('자동 넘김 켜기'));
    await tester.pump();
    await tester.pump(const Duration(seconds: 4));
    expect(find.text('2 / 3'), findsOneWidget);

    // 뒤로 가면 dispose 에서 타이머를 끕니다. 남아 있으면 테스트가 "타이머가 남았다"고 실패합니다.
    await tester.pageBack();
    await tester.pumpAndSettle();
  });

  testWidgets('함께공: 퀴즈를 다 고르면 결과가 나오고 다시 하기로 돌아간다', (tester) async {
    await openTopicsTab(tester, FakeApi());
    await openCard(tester, 'global 샘플 기능');

    expect(find.text('Hello Jeju'), findsOneWidget);
    await tester.tap(find.text('Hill hike'));
    await tester.pump();
    await tester.tap(find.text('Black pork'));
    await tester.pump();

    expect(find.text('Your Jeju is'), findsOneWidget);
    expect(find.text('Hills'), findsOneWidget);
    expect(find.text('Start over'), findsOneWidget);

    await tester.tap(find.text('Start over'));
    await tester.pump();
    expect(find.text('Pick a morning'), findsOneWidget);
  });

  testWidgets('함께공: 말을 바꾸면 그 말로 다시 불러온다', (tester) async {
    final api = _RecordingApi();
    await openTopicsTab(tester, api);
    await openCard(tester, 'global 샘플 기능');

    await tester.tap(find.text('日本語'));
    await tester.pumpAndSettle();
    expect(api.langs, ['en', 'ja']);
  });

  testWidgets('탐라아라길: notice 가 보이고, 달을 바꾸면 그 달로 다시 불러온다', (tester) async {
    final api = _RecordingApi();
    await openTopicsTab(tester, api);
    await openCard(tester, 'local 샘플 기능');

    expect(find.text('수업용 샘플 자료입니다.'), findsOneWidget);
    expect(find.text('11월 제철'), findsOneWidget);
    expect(find.text('제철'), findsOneWidget); // 제철인 방어 하나만

    await tester.tap(find.text('3월'));
    await tester.pumpAndSettle();
    expect(api.months, [null, 3]);
    expect(find.text('3월 제철'), findsOneWidget);
  });
}

class _FailingTopicsApi extends FakeApi {
  @override
  Future<List<Topic>> getTopics() async => throw const ApiException('서버에 연결할 수 없어요.');
}

/// 불린 말 · 달을 기록하는 가짜 서버.
class _RecordingApi extends FakeApi {
  final langs = <String>[];
  final months = <int?>[];

  @override
  Future<GlobalGuide> getGlobalGuide({String lang = 'en'}) {
    langs.add(lang);
    return super.getGlobalGuide(lang: lang);
  }

  @override
  Future<LocalGuide> getLocalGuide({int? month}) {
    months.add(month);
    return super.getLocalGuide(month: month);
  }
}
