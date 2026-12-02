import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/widgets/tap_gosori.dart';

/// 누른 자리에 고소리가 술을 따르는 효과 (웹 고소리 커서의 앱판)
void main() {
  group('pourAngle (웹 @keyframes gosori-pour 와 같은 모양)', () {
    const max = -32 * math.pi / 180;
    test('처음과 끝은 똑바로 섭니다', () {
      expect(pourAngle(0), 0);
      expect(pourAngle(1), 0);
    });
    test('30%~55% 동안 대롱 쪽으로 32도 기운 채 멈춥니다', () {
      expect(pourAngle(0.3), closeTo(max, 1e-9));
      expect(pourAngle(0.45), closeTo(max, 1e-9));
    });
    test('기우는 중 · 돌아오는 중에는 그 사이 각도', () {
      expect(pourAngle(0.15), inExclusiveRange(max, 0));
      expect(pourAngle(0.8), inExclusiveRange(max, 0));
    });
  });

  test('dropProgress: 거의 다 기운 뒤(25%)부터 떨어지고 95% 에 다 떨어집니다', () {
    expect(dropProgress(0.1), isNull);
    expect(dropProgress(0.25), 0);
    expect(dropProgress(0.95), closeTo(1, 1e-9));
    expect(dropProgress(1), 1);
  });

  Widget host({bool reduceMotion = false, VoidCallback? onTap}) => MaterialApp(
    home: MediaQuery(
      data: MediaQueryData(disableAnimations: reduceMotion),
      child: TapGosori(
        child: Scaffold(body: Center(child: ElevatedButton(onPressed: onTap, child: const Text('버튼')))),
      ),
    ),
  );

  testWidgets('누르면 그 자리에 고소리가 나타났다가 끝나면 사라집니다', (tester) async {
    await tester.pumpWidget(host());
    await tester.tapAt(const Offset(100, 200));
    await tester.pump();
    expect(find.byType(GosoriPour), findsOneWidget);
    // 대롱 끝이 누른 자리에 오도록 놓였는지
    final topLeft = tester.getTopLeft(find.byType(GosoriPour));
    expect(topLeft.dx, closeTo(100 - gosoriTip.dx * gosoriScale, 0.01));
    expect(topLeft.dy, closeTo(200 - gosoriTip.dy * gosoriScale, 0.01));

    await tester.pump(gosoriPourDuration + const Duration(milliseconds: 50));
    expect(find.byType(GosoriPour), findsNothing);
  });

  testWidgets('효과가 누름을 가로채지 않아 아래 버튼이 그대로 눌립니다', (tester) async {
    var taps = 0;
    await tester.pumpWidget(host(onTap: () => taps++));
    await tester.tap(find.text('버튼'));
    await tester.pump();
    expect(taps, 1);
    expect(find.byType(GosoriPour), findsOneWidget);
    await tester.pumpAndSettle();
  });

  testWidgets('빠르게 여러 번 눌러도 효과는 ${TapGosori.maxEffects}개까지만 남습니다', (tester) async {
    await tester.pumpWidget(host());
    for (var i = 0; i < 8; i++) {
      await tester.tapAt(Offset(50.0 + i * 20, 300));
    }
    await tester.pump();
    expect(find.byType(GosoriPour), findsNWidgets(TapGosori.maxEffects));
    await tester.pumpAndSettle();
    expect(find.byType(GosoriPour), findsNothing);
  });

  testWidgets('움직임 줄이기 설정이면 띄우지 않습니다', (tester) async {
    await tester.pumpWidget(host(reduceMotion: true));
    await tester.tapAt(const Offset(100, 200));
    await tester.pump();
    expect(find.byType(GosoriPour), findsNothing);
  });
}
