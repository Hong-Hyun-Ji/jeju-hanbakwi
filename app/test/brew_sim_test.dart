import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/brew_sim.dart';

/// 술 빚기 계산 — 웹 brewery/src/lib/brewSim.test.ts 와 같은 기대값입니다.
void main() {
  group('발효', () {
    test('담근 날은 0도, 날이 갈수록 오릅니다', () {
      expect(fermentAbv(0, Temp.mild), 0);
      expect(fermentAbv(7, Temp.mild), greaterThan(fermentAbv(3, Temp.mild)));
    });
    test('적당한 온도로 3주 두면 약주 도수(13~16도)쯤 됩니다', () {
      expect(fermentAbv(21, Temp.mild), inInclusiveRange(13, 16));
    });
    test('더우면 빨리 오르지만 덜 오르고, 오래 두면 시큼해집니다', () {
      expect(fermentAbv(3, Temp.hot), greaterThan(fermentAbv(3, Temp.cool)));
      expect(fermentAbv(30, Temp.hot), lessThan(fermentAbv(30, Temp.cool)));
      expect(isSour(10, Temp.hot), isTrue);
      expect(isSour(30, Temp.cool), isFalse);
    });
    test('술독 모습이 날짜에 따라 바뀝니다', () {
      expect(fermentState(1, Temp.mild), FermentState.start);
      expect(fermentState(7, Temp.mild), FermentState.bubbling);
      expect(fermentState(20, Temp.mild), FermentState.calm);
      expect(fermentState(12, Temp.hot), FermentState.sour);
    });
  });

  group('거르기 · 증류', () {
    test('탁주는 물을 타 원주보다 낮습니다 (15도 → 6~7도)', () {
      expect(takjuAbv(15), closeTo(6.8, 0.05));
    });
    test('고소리 증류: 1/3 받으면 45도, 2/3 이면 40도, 끝까지 받으면 35도', () {
      expect(distillAbv(1 / 3), 45);
      expect(distillAbv(2 / 3), 40);
      expect(distillAbv(1), 35);
    });
    test('지금 떨어지는 방울은 50도에서 20도로 내려갑니다', () {
      expect(dropAbv(0), 50);
      expect(dropAbv(1), 20);
    });
    test('받은 양은 0~500ml', () {
      expect(distillMl(0.5), 250);
      expect(distillMl(2), 500);
    });
  });

  group('결과', () {
    test('길에 따라 최종 도수와 종류가 정해집니다', () {
      expect(finalAbv(BrewPath.yakju, 15, 0, false), 15);
      expect(finalAbv(BrewPath.takju, 15, 0, false), takjuAbv(15));
      expect(finalAbv(BrewPath.distill, 15, 2 / 3, false), 40);
      expect(finalType(BrewPath.distill), '증류주');
    });
    test('시큼해지면 원주 도수가 떨어집니다', () {
      expect(finalAbv(BrewPath.yakju, 15, 0, true), 12);
    });
    test('차조로 내린 증류주는 고소리술과 비슷합니다', () {
      expect(similarLiquors(Grain.millet, BrewPath.distill), contains('고소리술'));
      expect(similarLiquors(Grain.rice, BrewPath.takju), isNotEmpty);
    });
  });

  test('도수 글자: 소수점 아래가 0 이면 떼고 씁니다', () {
    expect(abvText(15.0), '15');
    expect(abvText(6.8), '6.8');
  });
}
