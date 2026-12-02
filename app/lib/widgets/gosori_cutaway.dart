// 고소리 단면 그림: 반으로 자른 고소리 안에서 김이 오르고, 귀때에서 이슬 방울이 술병으로 떨어집니다.
// 웹은 같은 모양을 3D 로 돌려 보지만(three.js), 앱에 3D 를 넣으면 무겁고 패키지가 늘어서 같은 숫자로 2D 단면을 그립니다.
// 모양 숫자와 움직임 계산은 gosori_shape.dart(웹 lib/gosori3d.ts 와 같음)에 있습니다.
import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';

import '../gosori_shape.dart';
import '../theme.dart';

/// 그림에 담을 범위(세계 좌표). 왼쪽 번호표 자리 ~ 오른쪽 술병, 아래 불 ~ 위 찬물 그릇.
const _left = -1.95, _right = 2.95, _bottom = -0.55, _top = 3.6;
const _steamCount = 22;
const _dropPeriod = 1.3; // 초 (웹과 같음)

class GosoriCutaway extends StatefulWidget {
  const GosoriCutaway({super.key});

  @override
  State<GosoriCutaway> createState() => _GosoriCutawayState();
}

class _GosoriCutawayState extends State<GosoriCutaway> with SingleTickerProviderStateMixin {
  // 움직임을 끈 사람에게 보여 줄 멈춘 장면의 시각. 김이 고루 퍼져 있는 때를 골랐습니다.
  static const _stillSeconds = 2.0;
  final _seconds = ValueNotifier<double>(_stillSeconds);
  late final Ticker _ticker = createTicker(_onTick);

  ScrollPosition? _position;
  bool _still = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    // 화면 밖(위아래로 스크롤해 지나감)이면 시계를 멈춰 배터리를 아낍니다. 스크롤할 때마다 보이는지 다시 봅니다.
    final position = Scrollable.maybeOf(context)?.position;
    if (position != _position) {
      _position?.removeListener(_syncTicker);
      _position = position?..addListener(_syncTicker);
    }
    WidgetsBinding.instance.addPostFrameCallback((_) => _syncTicker());
  }

  bool get _onScreen {
    final box = context.findRenderObject() as RenderBox?;
    if (box == null || !box.attached || !box.hasSize) return false;
    final top = box.localToGlobal(Offset.zero).dy;
    return top < MediaQuery.sizeOf(context).height && top + box.size.height > 0;
  }

  void _syncTicker() {
    if (!mounted) return;
    final run = !_still && _onScreen;
    if (run && !_ticker.isActive) _ticker.start();
    if (!run && _ticker.isActive) _ticker.stop();
  }

  // 시계를 다시 켜면 elapsed 가 0 부터라, 멈춘 동안의 시각을 이어 붙입니다.
  double _base = _stillSeconds;
  double _last = 0;

  void _onTick(Duration elapsed) {
    final now = elapsed.inMicroseconds / 1e6;
    if (now < _last) _base = _seconds.value; // 새로 켜졌음
    _last = now;
    _seconds.value = _base + now;
  }

  @override
  void dispose() {
    _position?.removeListener(_syncTicker);
    _ticker.dispose();
    _seconds.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AspectRatio(
      aspectRatio: (_right - _left) / (_top - _bottom),
      child: CustomPaint(painter: _CutawayPainter(_seconds)),
    );
  }
}

class _CutawayPainter extends CustomPainter {
  _CutawayPainter(this.seconds) : super(repaint: seconds);
  final ValueNotifier<double> seconds;

  @override
  void paint(Canvas canvas, Size size) {
    final s = seconds.value;
    final k = size.width / (_right - _left);
    Offset o(double x, double y) => Offset((x - _left) * k, (_top - y) * k);
    final stroke = Paint()
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    final fill = Paint();

    // 한쪽 벽 선: 모양을 부드럽게 늘려 x 부호(side)만 바꿔 그립니다.
    Path wall(Profile p, double side, {double dx = 0}) {
      final pts = smooth(p);
      final path = Path()..moveTo(o(dx + side * pts.first.$1, pts.first.$2).dx, o(0, pts.first.$2).dy);
      for (final (r, y) in pts.skip(1)) {
        path.lineTo(o(dx + side * r, y).dx, o(0, y).dy);
      }
      return path;
    }

    // 모양 안쪽을 [upTo] 높이까지 채운 면 (솥 안의 술, 그릇 안의 찬물)
    Path filled(Profile p, double upTo) {
      final pts = smooth(p).where((e) => e.$2 <= upTo).toList()..add((radiusAt(p, upTo), upTo));
      final path = Path()..moveTo(o(pts.first.$1, pts.first.$2).dx, o(0, pts.first.$2).dy);
      for (final (r, y) in pts.skip(1)) {
        path.lineTo(o(r, y).dx, o(0, y).dy);
      }
      for (final (r, y) in pts.reversed) {
        path.lineTo(o(-r, y).dx, o(0, y).dy);
      }
      return path..close();
    }

    // 1) 불: 솥 아래 불꽃 다섯 개가 일렁입니다.
    fill.color = ArtColors.flameOrange;
    for (var i = 0; i < 5; i++) {
      final x = -0.6 + i * 0.3;
      final h = 0.32 + 0.14 * math.sin(s * 7 + i * 1.7).abs();
      canvas.drawPath(
        Path()
          ..moveTo(o(x - 0.11, -0.4).dx, o(0, -0.4).dy)
          ..lineTo(o(x, -0.4 + h).dx, o(0, -0.4 + h).dy)
          ..lineTo(o(x + 0.11, -0.4).dx, o(0, -0.4).dy)
          ..close(),
        fill,
      );
    }

    // 2) 솥 안의 오메기술 → 솥 벽
    fill.color = ArtColors.sool;
    canvas.drawPath(filled(pot, soolY), fill);
    stroke
      ..color = ArtColors.pot
      ..strokeWidth = 0.11 * k;
    canvas.drawPath(Path()..moveTo(o(-1.0, 0.15).dx, o(0, 0.15).dy)..lineTo(o(1.0, 0.15).dx, o(0, 0.15).dy), stroke);
    for (final side in [-1.0, 1.0]) {
      canvas.drawPath(wall(pot, side), stroke);
    }

    // 3) 김 알갱이: 술 위에서 찬물 그릇 아래까지 오릅니다.
    for (var i = 0; i < _steamCount; i++) {
      final p = steamAt(i, _steamCount, s);
      fill.color = ArtColors.steam.withValues(alpha: p.opacity);
      canvas.drawCircle(o(p.x, p.y), 0.065 * k, fill);
    }

    // 4) 고소리 몸통 벽 (반으로 자른 단면이라 양쪽 벽만 보입니다)
    stroke
      ..color = ArtColors.jarBand
      ..strokeWidth = 0.12 * k;
    for (final side in [-1.0, 1.0]) {
      canvas.drawPath(wall(body, side), stroke);
    }

    // 5) 찬물 그릇: 찬물 → 그릇 벽
    fill.color = ArtColors.coldWater;
    canvas.drawPath(filled(bowl, waterY), fill);
    stroke
      ..color = ArtColors.jarClay
      ..strokeWidth = 0.1 * k;
    for (final side in [-1.0, 1.0]) {
      canvas.drawPath(wall(bowl, side), stroke);
    }

    // 6) 귀때(주둥이) → 술병 → 떨어지는 이슬 방울
    final sp = smooth(spout, per: 8);
    final spoutPath = Path()..moveTo(o(sp.first.$1, sp.first.$2).dx, o(0, sp.first.$2).dy);
    for (final (x, y) in sp.skip(1)) {
      spoutPath.lineTo(o(x, y).dx, o(0, y).dy);
    }
    stroke
      ..color = ArtColors.jarClay
      ..strokeWidth = 0.15 * k;
    canvas.drawPath(spoutPath, stroke);

    final bottlePath = wall(bottle, 1, dx: bottleX);
    final back = smooth(bottle).reversed;
    for (final (r, y) in back) {
      bottlePath.lineTo(o(bottleX - r, y).dx, o(0, y).dy);
    }
    fill.color = ArtColors.jarClay;
    canvas.drawPath(bottlePath..close(), fill);

    fill.color = ArtColors.coldWater;
    for (var i = 0; i < 2; i++) {
      final y = dropY(cycle(s / _dropPeriod + i / 2));
      if (y != null) canvas.drawCircle(o(spoutEnd.$1, y), 0.075 * k, fill);
    }

    // 7) 번호표: 설명 목록(1 솥 · 2 고소리 · 3 귀때)과 같은 번호
    _badge(canvas, k, '1', o(-1.78, 0.5), o(-1.42, 0.55));
    _badge(canvas, k, '2', o(-1.78, 1.95), o(-0.7, 1.95));
    _badge(canvas, k, '3', o(1.55, 3.2), o(1.55, 2.72));
  }

  void _badge(Canvas canvas, double k, String n, Offset at, Offset to) {
    canvas.drawLine(at, to, Paint()
      ..color = AppColors.red
      ..strokeWidth = 1);
    canvas.drawCircle(at, 0.17 * k, Paint()..color = AppColors.red);
    final tp = TextPainter(
      text: TextSpan(text: n, style: TextStyle(color: Colors.white, fontSize: 0.2 * k, fontWeight: FontWeight.w700)),
      textDirection: ui.TextDirection.ltr,
    )..layout();
    tp.paint(canvas, at - Offset(tp.width / 2, tp.height / 2));
  }

  @override
  bool shouldRepaint(_CutawayPainter old) => old.seconds != seconds;
}
