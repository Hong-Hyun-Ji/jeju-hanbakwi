import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/gosori_shape.dart';
import 'package:jeju_hanbakwi/widgets/gosori_cutaway.dart';

/// 고소리 모양 · 움직임 (웹 brewery/src/lib/gosori3d.test.ts 와 같은 규칙) + 단면 그림 위젯
void main() {
  group('모양', () {
    test('모든 모양은 아래에서 위로 이어집니다', () {
      for (final p in [pot, body, bowl]) {
        for (var i = 1; i < p.length; i++) {
          expect(p[i].$2, greaterThanOrEqualTo(p[i - 1].$2));
        }
      }
    });
    test('몸통은 솥 입 안에 앉고, 허리가 위아래보다 잘록합니다', () {
      expect(body.first.$2, lessThan(pot.last.$2));
      expect(radiusAt(body, 1.95), lessThan(radiusAt(body, 1.2)));
      expect(radiusAt(body, 1.95), lessThan(radiusAt(body, 2.8)));
    });
    test('찬물 그릇 바닥은 몸통 안으로 내려가 있습니다', () {
      expect(bowl.first.$2, lessThan(body.last.$2));
    });
    test('smooth: 처음과 끝 점은 그대로, 점이 늘어납니다', () {
      final s = smooth(body);
      expect(s.first, body.first);
      expect(s.last, body.last);
      expect(s.length, greaterThan(body.length * 5));
    });
  });

  group('움직임', () {
    test('cycle: 0~1 을 되풀이합니다', () {
      expect(cycle(1.25), closeTo(0.25, 1e-9));
      expect(cycle(-0.25), closeTo(0.75, 1e-9));
    });
    test('이슬 방울은 점점 빨리 떨어지고, 병에 들어가면 보이지 않습니다', () {
      expect(dropY(0), closeTo(spoutEnd.$2, 1e-9));
      final a = spoutEnd.$2 - dropY(0.2)!;
      final b = dropY(0.2)! - dropY(0.4)!;
      expect(b, greaterThan(a));
      expect(dropY(0.8), isNull);
    });
    test('김은 술 위 ~ 찬물 그릇 아래를 오르고 몸통 벽을 뚫지 않습니다', () {
      for (var s = 0.0; s < 8; s += 0.37) {
        for (var i = 0; i < 22; i++) {
          final p = steamAt(i, 22, s);
          expect(p.y, greaterThan(soolY));
          expect(p.y, lessThan(bowl.first.$2));
          expect(p.x.abs(), lessThan(radiusAt(body, p.y)));
          expect(p.opacity, greaterThanOrEqualTo(0));
        }
      }
    });
  });

  testWidgets('단면 그림이 그려지고, 움직임을 끈 사람에게는 멈춘 그림입니다', (tester) async {
    await tester.pumpWidget(
      const MediaQuery(
        data: MediaQueryData(disableAnimations: true),
        child: Directionality(textDirection: TextDirection.ltr, child: Center(child: SizedBox(width: 360, child: GosoriCutaway()))),
      ),
    );
    expect(tester.takeException(), isNull);
    // 멈춘 그림이면 다음 장면을 기다릴 게 없어 바로 끝납니다(움직이면 pumpAndSettle 이 끝나지 않음).
    await tester.pumpAndSettle();
    final size = tester.getSize(find.byType(GosoriCutaway));
    expect(size.width, 360);
    expect((size.width / size.height - 4.9 / 4.15).abs(), lessThan(0.01));
  });

  testWidgets('움직임이 켜져 있으면 시간이 흐르며 다시 그립니다', (tester) async {
    await tester.pumpWidget(
      const Directionality(textDirection: TextDirection.ltr, child: Center(child: SizedBox(width: 360, child: GosoriCutaway()))),
    );
    await tester.pump(const Duration(milliseconds: 500));
    await tester.pump(const Duration(milliseconds: 500));
    expect(tester.takeException(), isNull);
  });
}
