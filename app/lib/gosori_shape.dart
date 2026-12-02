// 고소리(제주의 옹기 증류기) 모양과 움직임 계산. 웹 brewery/src/lib/gosori3d.ts 와 같은 숫자 · 같은 규칙입니다.
// 웹은 이 모양을 3D 로 돌려 보고, 앱은 같은 모양을 반으로 자른 단면 그림(widgets/gosori_cutaway.dart)으로 보여 줍니다.
// 단위 1 은 실제로 약 10cm 입니다.
import 'dart:math' as math;

/// [반지름, 높이] 점들. 아래에서 위로.
typedef Profile = List<(double, double)>;

/// 솥: 넓고 얕은 무쇠솥
const Profile pot = [(0, 0.15), (1.0, 0.15), (1.35, 0.45), (1.45, 0.72), (1.5, 0.8)];

/// 고소리 몸통: 아래가 불룩하고 허리(높이 1.95)가 잘록하며 위가 다시 불룩한 옹기
const Profile body = [(1.25, 0.75), (1.3, 1.05), (1.2, 1.45), (0.62, 1.95), (0.75, 2.2), (1.15, 2.6), (1.2, 2.95), (1.05, 3.2)];

/// 찬물 그릇: 바닥(높이 2.75)이 몸통 안으로 내려가 김을 식힙니다.
const Profile bowl = [(0, 2.75), (0.5, 2.75), (0.95, 3.05), (1.18, 3.45)];

/// 술병
const Profile bottle = [(0, 0), (0.35, 0), (0.42, 0.35), (0.38, 0.7), (0.14, 0.95), (0.12, 1.15), (0.16, 1.2)];

const double bottleX = 2.38;

/// 귀때가 지나는 점: 몸통 옆 → 바깥 아래로 (x, y)
const List<(double, double)> spout = [(1.15, 2.85), (1.8, 2.55), (bottleX, 2.1)];
final spoutEnd = spout.last;
final double bottleMouthY = bottle.last.$2;
const double soolY = 0.6;
const double waterY = 3.35;

/// 모양에서 높이 [y] 의 반지름. 범위 밖이면 가장 가까운 끝 값.
double radiusAt(Profile profile, double y) {
  if (y <= profile.first.$2) return profile.first.$1;
  for (var i = 1; i < profile.length; i++) {
    final (r0, y0) = profile[i - 1];
    final (r1, y1) = profile[i];
    if (y <= y1) return y1 == y0 ? r1 : r0 + (r1 - r0) * (y - y0) / (y1 - y0);
  }
  return profile.last.$1;
}

/// 0~1 사이를 되풀이합니다. (음수도 0~1 로)
double cycle(double t) => ((t % 1) + 1) % 1;

/// 귀때에서 떨어지는 이슬 방울의 높이. 앞 70% 는 점점 빨리 떨어지고, 뒤 30% 는 병 안이라 보이지 않습니다(null).
double? dropY(double phase) {
  const fall = 0.7;
  final p = cycle(phase);
  if (p >= fall) return null;
  final k = p / fall;
  return spoutEnd.$2 - (spoutEnd.$2 - bottleMouthY) * k * k;
}

/// 김 알갱이 하나의 자리와 진하기. 술 위에서 생겨 찬물 그릇 바닥까지 오르며 몸통 안쪽을 벗어나지 않습니다.
/// 앱은 단면(앞에서 본 모습)이라 x · y 만 씁니다.
({double x, double y, double opacity}) steamAt(int i, int n, double seconds, {double speed = 0.25}) {
  final phase = cycle(seconds * speed + i / n);
  final y = soolY + 0.05 + (bowl.first.$2 - 0.1 - soolY) * phase;
  final r = radiusAt(body, y) * 0.6 * (0.35 + 0.65 * math.sin(i * 12.9898).abs());
  final angle = i * 2.399 + seconds * 0.6;
  return (x: math.cos(angle) * r, y: y, opacity: math.sin(math.pi * phase) * 0.85);
}

/// 점이 적은 모양을 부드러운 곡선 위의 점들로 늘립니다(Catmull-Rom). 그림이 각져 보이지 않게 합니다.
List<(double, double)> smooth(List<(double, double)> pts, {int per = 10}) {
  if (pts.length < 3) return pts;
  final out = <(double, double)>[];
  for (var i = 0; i < pts.length - 1; i++) {
    final p0 = pts[math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[math.min(i + 2, pts.length - 1)];
    for (var s = 0; s < per; s++) {
      final t = s / per, t2 = t * t, t3 = t2 * t;
      double f(double a, double b, double c, double d) =>
          0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.add((f(p0.$1, p1.$1, p2.$1, p3.$1), f(p0.$2, p1.$2, p2.$2, p3.$2)));
    }
  }
  out.add(pts.last);
  return out;
}
