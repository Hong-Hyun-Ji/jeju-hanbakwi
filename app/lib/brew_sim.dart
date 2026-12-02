// 술 빚기 체험의 계산. 화면 없이 테스트하려고 따로 뺐습니다. (웹 brewery/src/lib/brewSim.ts 와 같은 식)
// 숫자는 "제주 술 이야기" 에서 조사한 값에 맞춘 대략적인 학습용 값입니다(실제 양조와 다름).
//  - 발효 원주: 13~16도 안팎 (오메기술 13 · 15도, 오메기 맑은술 16도)
//  - 고소리 증류: 처음 술(초바디) 45~50도 → 나중 술(후바디) 35도쯤, 모으면 40도 안팎
import 'dart:math' as math;

/// 이름(name)은 글 사전의 열쇠와 같습니다. 예: brew.grain.items.millet
enum Grain { millet, rice, barley }

enum Temp { cool, mild, hot }

enum BrewPath { takju, yakju, distill }

enum Vessel { onggi, oak, none }

enum FermentState { start, bubbling, calm, sour }

double _round1(double n) => (n * 10).round() / 10;
double _clamp(double n, double min, double max) => math.min(max, math.max(min, n));

/// 온도마다 오를 수 있는 도수(max)와 빠르기(k, 클수록 느림). 더우면 빨리 오르지만 덜 오르고 쉬어 버립니다.
const Map<Temp, ({double max, double k, int sourAfter})> _ferment = {
  Temp.cool: (max: 16, k: 9, sourAfter: 99),
  Temp.mild: (max: 15, k: 5, sourAfter: 24),
  Temp.hot: (max: 12, k: 3, sourAfter: 8),
};

/// 발효 며칠 뒤의 원주 도수(%). 처음엔 빨리 오르다 점점 느려집니다.
double fermentAbv(int days, Temp temp) {
  final f = _ferment[temp]!;
  final d = _clamp(days.toDouble(), 0, 60);
  return _round1(f.max * (1 - math.exp(-d / f.k)));
}

/// 너무 덥거나 너무 오래 두면 시큼해집니다(초산 발효를 단순하게 흉내 냄).
bool isSour(int days, Temp temp) => days > _ferment[temp]!.sourAfter;

/// 술독 모습: 막 담금 → 보글보글 → 차분 (또는 시큼). 화면의 거품 양을 정할 때 씁니다.
FermentState fermentState(int days, Temp temp) {
  if (isSour(days, temp)) return FermentState.sour;
  if (days < 3) return FermentState.start;
  if (days < 15) return FermentState.bubbling;
  return FermentState.calm;
}

/// 탁주: 원주를 체에 거르고 물을 타 마시기 좋게 낮춘 도수.
double takjuAbv(double baseAbv) => _round1(baseAbv * 0.45);

/// 고소리 증류: 받은 양의 비율(0~1)에 따른 평균 도수.
/// 처음 방울은 50도에서 끝 방울 20도까지 고르게 내려간다고 보고, 받은 만큼의 평균을 냅니다.
/// 1/3 쯤 받으면 45도, 2/3 쯤이면 40도, 끝까지 받으면 35도.
double distillAbv(double fraction) => _round1(50 - 15 * _clamp(fraction, 0.05, 1));

/// 지금 떨어지는 방울의 도수 (화면의 "지금 방울" 숫자).
double dropAbv(double fraction) => _round1(50 - 30 * _clamp(fraction, 0, 1));

/// 받은 양(ml). 술독 하나에서 증류주는 많이 나오지 않습니다.
int distillMl(double fraction) => (_clamp(fraction, 0, 1) * 500).round();

/// 길을 고른 뒤 최종 도수. 시큼해졌으면 도수가 조금 떨어집니다(알코올이 식초로 바뀜).
double finalAbv(BrewPath path, double baseAbv, double fraction, bool sour) {
  final base = sour ? _round1(baseAbv * 0.8) : baseAbv;
  switch (path) {
    case BrewPath.takju:
      return takjuAbv(base);
    case BrewPath.yakju:
      return base;
    case BrewPath.distill:
      return distillAbv(fraction);
  }
}

/// 도감의 종류 이름(서버 값과 같음).
String finalType(BrewPath path) => switch (path) {
  BrewPath.takju => '탁주',
  BrewPath.yakju => '약주',
  BrewPath.distill => '증류주',
};

/// 결과와 비슷한 실제 제주 술(도감에 있는 이름).
List<String> similarLiquors(Grain grain, BrewPath path) {
  if (path == BrewPath.takju) {
    return grain == Grain.rice ? ['제주우도땅콩생막걸리', '패치배치 만다린'] : ['제주우도땅콩생막걸리'];
  }
  if (path == BrewPath.yakju) {
    return grain == Grain.millet ? ['오메기술', '오메기 맑은술'] : ['맑은바당', '오메기술'];
  }
  if (grain == Grain.millet) return ['고소리술', '제주술익는집 고소리술'];
  if (grain == Grain.rice) return ['성산포소주', '제주낭만'];
  return ['성산포소주', '고소리술'];
}

/// 도수를 화면에 쓰는 모양. 15.0 → "15", 6.8 → "6.8" (웹의 숫자 표기와 맞춤)
String abvText(double abv) => abv == abv.roundToDouble() ? abv.toInt().toString() : abv.toString();
