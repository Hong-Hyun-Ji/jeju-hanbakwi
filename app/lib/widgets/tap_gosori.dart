// 화면을 누른 자리에 작은 고소리가 나타나 기울어 술 한 방울을 따르고 사라집니다.
// 웹의 고소리 마우스 커서(brewery/src/components/GosoriCursor.tsx)를 휴대폰에 맞게 옮긴 것입니다.
// 휴대폰에는 따라다니는 커서가 없어서 "누른 순간" 의 움직임만 보여 줍니다.
import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../theme.dart';
import 'brew_art.dart' show svgPath;

/// 고소리 그림 좌표(36×36) 안의 대롱 끝. 웹과 같은 점이고, 누른 자리에 이 점이 옵니다.
const gosoriTip = Offset(3, 31);

/// 웹 커서(36px)보다 손가락에 가려지지 않게 조금 크게 그립니다.
const gosoriScale = 1.4;

/// 한 번 누른 움직임의 길이: 기울기(0.6초)가 끝나고 방울이 사라질 때까지
const gosoriPourDuration = Duration(milliseconds: 750);

/// 진행 [t](0~1)에서 고소리가 기운 각도(라디안, 음수 = 대롱 쪽으로).
/// 웹 @keyframes gosori-pour 와 같은 모양: 0~30% 기울고, 55% 까지 멈췄다가, 끝까지 돌아옵니다.
double pourAngle(double t) {
  const max = -32 * math.pi / 180;
  if (t <= 0 || t >= 1) return 0;
  if (t < 0.3) return max * Curves.easeInOut.transform(t / 0.3);
  if (t < 0.55) return max;
  return max * (1 - Curves.easeInOut.transform((t - 0.55) / 0.45));
}

/// 진행 [t] 에서 방울이 떨어진 정도(0~1). 고소리가 거의 다 기운 뒤(25%)부터 떨어집니다. 시작 전은 null.
double? dropProgress(double t) {
  if (t < 0.25) return null;
  return ((t - 0.25) / 0.7).clamp(0.0, 1.0);
}

/// [child] 를 감싸, 어디를 누르든 그 자리에 고소리 효과를 띄웁니다. 누름 자체는 가로채지 않습니다.
class TapGosori extends StatefulWidget {
  const TapGosori({super.key, required this.child});
  final Widget child;

  /// 빠르게 여러 번 눌러도 화면에 남는 효과 수는 이만큼까지만
  static const maxEffects = 5;

  @override
  State<TapGosori> createState() => _TapGosoriState();
}

class _TapGosoriState extends State<TapGosori> {
  final _effects = <({int id, Offset at})>[];
  int _nextId = 0;

  void _add(PointerDownEvent e) {
    // 움직임 줄이기 설정(접근성)을 켠 사람에게는 띄우지 않습니다.
    if (MediaQuery.maybeDisableAnimationsOf(context) ?? false) return;
    setState(() {
      if (_effects.length >= TapGosori.maxEffects) _effects.removeAt(0);
      _effects.add((id: _nextId++, at: e.localPosition));
    });
  }

  void _remove(int id) {
    if (!mounted) return;
    setState(() => _effects.removeWhere((x) => x.id == id));
  }

  @override
  Widget build(BuildContext context) {
    // translucent: 효과만 띄우고, 누름은 아래 버튼 · 스크롤로 그대로 넘깁니다.
    return Listener(
      behavior: HitTestBehavior.translucent,
      onPointerDown: _add,
      child: Stack(
        alignment: Alignment.topLeft,
        fit: StackFit.passthrough,
        children: [
          widget.child,
          for (final e in _effects)
            Positioned(
              left: e.at.dx - gosoriTip.dx * gosoriScale,
              top: e.at.dy - gosoriTip.dy * gosoriScale,
              child: IgnorePointer(
                child: GosoriPour(key: ValueKey(e.id), onDone: () => _remove(e.id)),
              ),
            ),
        ],
      ),
    );
  }
}

/// 고소리 하나가 기울어 따르고 사라지는 움직임. 끝나면 [onDone] 을 부릅니다.
class GosoriPour extends StatefulWidget {
  const GosoriPour({super.key, required this.onDone});
  final VoidCallback onDone;

  @override
  State<GosoriPour> createState() => _GosoriPourState();
}

class _GosoriPourState extends State<GosoriPour> with SingleTickerProviderStateMixin {
  late final AnimationController _clock = AnimationController(vsync: this, duration: gosoriPourDuration)
    ..addStatusListener((s) {
      if (s == AnimationStatus.completed) widget.onDone();
    })
    ..forward();

  @override
  void dispose() {
    _clock.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    const side = 36 * gosoriScale;
    // 방울이 그림 아래로 떨어지므로 그리는 칸을 아래로 넉넉히 둡니다.
    return SizedBox(
      width: side,
      height: side + 30 * gosoriScale,
      child: CustomPaint(painter: _GosoriPainter(_clock)),
    );
  }
}

class _GosoriPainter extends CustomPainter {
  _GosoriPainter(this.clock) : super(repaint: clock);
  final Animation<double> clock;

  // 웹 커서와 같은 그림 (36×36 좌표)
  static final _spout = svgPath('M18 16 L4 30');
  static final _pot = svgPath('M13 23 L35 23 Q35.5 30 30 33 L18 33 Q12.5 30 13 23 Z');
  static final _body = svgPath('M17 9 L31 9 L33 23 L15 23 Z');
  static final _band = svgPath('M18.5 13.5 L29.5 13.5');
  static final _bowl = svgPath('M14.5 4 L33.5 4 L31.5 9 L16.5 9 Z');

  @override
  void paint(Canvas canvas, Size size) {
    final t = clock.value;
    // 마지막 30% 동안 전체가 흐려지며 사라집니다.
    final fade = t < 0.7 ? 1.0 : 1 - (t - 0.7) / 0.3;
    canvas.scale(gosoriScale);

    final drop = dropProgress(t);
    if (drop != null) {
      final c = gosoriTip + Offset(0, 4 + 28 * drop);
      final alpha = fade * (1 - drop);
      canvas.drawOval(Rect.fromCenter(center: c, width: 6, height: 8), Paint()..color = ArtColors.drop.withValues(alpha: alpha));
      canvas.drawOval(
        Rect.fromCenter(center: c, width: 6, height: 8),
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 0.8
          ..color = AppColors.ink.withValues(alpha: 0.25 * alpha),
      );
    }

    // 대롱 끝을 축으로 기울입니다. 그래서 누른 자리(대롱 끝)는 움직이지 않습니다.
    canvas.translate(gosoriTip.dx, gosoriTip.dy);
    canvas.rotate(pourAngle(t));
    canvas.translate(-gosoriTip.dx, -gosoriTip.dy);

    // 밝은 바탕 · 검은 바탕 어디서나 보이게 흰 테두리를 먼저 깔고 그 위에 색을 칠합니다.
    final edge = Paint()
      ..style = PaintingStyle.stroke
      ..strokeJoin = StrokeJoin.round
      ..strokeCap = StrokeCap.round
      ..color = Colors.white.withValues(alpha: fade);
    Paint fill(Color c) => Paint()..color = c.withValues(alpha: fade);
    Paint line(Color c, double w) => Paint()
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeWidth = w
      ..color = c.withValues(alpha: fade);

    canvas.drawPath(_spout, edge..strokeWidth = 4.6);
    canvas.drawPath(_spout, line(ArtColors.jarClay, 2.4));
    edge.strokeWidth = 2.8;
    for (final (path, color) in [(_pot, ArtColors.pot), (_body, ArtColors.jarBand), (_bowl, ArtColors.gosoriTop)]) {
      canvas.drawPath(path, edge);
      canvas.drawPath(path, fill(color));
    }
    canvas.drawPath(_band, line(ArtColors.jarClay, 1.2));
    canvas.drawRect(const Rect.fromLTWH(16.5, 5, 15, 1.8), fill(ArtColors.coldWater));
  }

  @override
  bool shouldRepaint(_GosoriPainter old) => old.clock != clock;
}
