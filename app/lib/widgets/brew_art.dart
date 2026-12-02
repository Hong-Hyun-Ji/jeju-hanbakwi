// 술 빚기 체험의 그림들: 옹기 술독 · 고소리(증류기) · 완성 병. (웹 brew/BrewArt.tsx 를 옮김)
// 웹의 SVG 좌표를 그대로 써서 CustomPainter 로 그립니다. 상태(차오름 · 거품 · 김 · 방울)에 따라 모습이 바뀝니다.
// 움직임은 되풀이되는 시계(0 → 1) 하나를 받아, 그림마다 늦게 시작하는 만큼(delay) 밀어서 씁니다.
import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../brew_sim.dart' show BrewPath, Vessel;
import '../theme.dart';

/// 웹 SVG 의 path 글자("M100 110 Q60 140 62 220 L210 335 Z")를 Flutter Path 로 바꿉니다.
/// 이 그림들에 쓰인 절대 좌표 명령 M · L · Q · Z 만 압니다.
Path svgPath(String d) {
  final tokens = RegExp(r'[MLQZ]|-?\d+(?:\.\d+)?').allMatches(d).map((m) => m.group(0)!).toList();
  final path = Path();
  var i = 0;
  double next() => double.parse(tokens[i++]);
  String cmd = 'M';
  while (i < tokens.length) {
    final tok = tokens[i];
    if (RegExp(r'[MLQZ]').hasMatch(tok)) {
      cmd = tok;
      i++;
      if (cmd == 'Z') {
        path.close();
        continue;
      }
    }
    switch (cmd) {
      case 'M':
        path.moveTo(next(), next());
        cmd = 'L'; // M 뒤에 이어지는 숫자는 L 로 봅니다(SVG 규칙)
      case 'L':
        path.lineTo(next(), next());
      case 'Q':
        path.quadraticBezierTo(next(), next(), next(), next());
    }
  }
  return path;
}

/// 되풀이 시계 [t](0~1, 한 바퀴 [period]초)에서 [delay]초 늦게 시작한 [duration]초짜리 움직임의 진행(0~1).
double loopPhase(double t, double period, double duration, double delay) {
  final seconds = t * period - delay;
  final p = (seconds % duration) / duration;
  return p < 0 ? p + 1 : p;
}

const double _period = 7.2; // 2.4 · 1.8 · 0.4 · 1.0 초 움직임이 모두 맞아떨어지는 길이

/// 그림을 viewBox(웹 SVG 크기)에 맞춰 늘리고 줄여 그리는 틀. 되풀이 시계도 여기서 돌립니다.
class _ArtCanvas extends StatefulWidget {
  const _ArtCanvas({required this.viewBox, required this.paint, this.animate = true, this.label});
  final Size viewBox;
  final void Function(Canvas canvas, double t) paint;
  final bool animate;
  final String? label;

  @override
  State<_ArtCanvas> createState() => _ArtCanvasState();
}

class _ArtCanvasState extends State<_ArtCanvas> with SingleTickerProviderStateMixin {
  late final AnimationController _clock = AnimationController(
    vsync: this,
    duration: Duration(milliseconds: (_period * 1000).round()),
  );

  @override
  void initState() {
    super.initState();
    _sync();
  }

  @override
  void didUpdateWidget(covariant _ArtCanvas oldWidget) {
    super.didUpdateWidget(oldWidget);
    _sync();
  }

  // 움직일 것이 없으면 시계를 멈춰 배터리를 아낍니다. 운영체제의 "움직임 줄이기" 설정도 따릅니다.
  void _sync() {
    final reduce = WidgetsBinding.instance.platformDispatcher.accessibilityFeatures.disableAnimations;
    if (widget.animate && !reduce) {
      if (!_clock.isAnimating) _clock.repeat();
    } else {
      _clock.stop();
    }
  }

  @override
  void dispose() {
    _clock.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: widget.label,
      excludeSemantics: widget.label == null,
      child: AspectRatio(
        aspectRatio: widget.viewBox.width / widget.viewBox.height,
        child: AnimatedBuilder(
          animation: _clock,
          builder: (context, _) => CustomPaint(painter: _FnPainter(widget.viewBox, widget.paint, _clock.value)),
        ),
      ),
    );
  }
}

class _FnPainter extends CustomPainter {
  _FnPainter(this.viewBox, this.draw, this.t);
  final Size viewBox;
  final void Function(Canvas canvas, double t) draw;
  final double t;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.scale(size.width / viewBox.width, size.height / viewBox.height);
    draw(canvas, t);
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant _FnPainter old) => true;
}

Paint _fill(Color c, [double opacity = 1]) => Paint()..color = c.withValues(alpha: c.a * opacity);

Paint _stroke(Color c, double width, [double opacity = 1]) => Paint()
  ..color = c.withValues(alpha: c.a * opacity)
  ..style = PaintingStyle.stroke
  ..strokeWidth = width
  ..strokeCap = StrokeCap.round
  ..strokeJoin = StrokeJoin.round;

/// 불꽃 하나: (x, bottom) 에서 위로 [h] 만큼. 흔들림(scaleY 1 ↔ 0.8)은 [phase] 로.
void _flame(Canvas canvas, double x, double bottom, double h, Color color, double phase) {
  final scale = 1 - 0.2 * math.sin(phase * math.pi); // 0→1 동안 1 → 0.8 → 1
  canvas.save();
  canvas.translate(x, bottom);
  canvas.scale(1, scale);
  final path = Path()
    ..moveTo(0, 0)
    ..quadraticBezierTo(-10, -h * 0.52, 0, -h)
    ..quadraticBezierTo(10, -h * 0.48, 0, 0);
  canvas.drawPath(path, _fill(color));
  canvas.restore();
}

// ---------------------------------------------------------------- 옹기 술독

const _jarBody = 'M100 110 Q60 140 62 220 Q64 310 110 335 L210 335 Q256 310 258 220 Q260 140 220 110 Z';

/// 옹기 술독
class Jar extends StatefulWidget {
  const Jar({
    super.key,
    required this.fill,
    required this.color,
    this.grainColor = ArtColors.millet,
    this.dropping = false,
    this.steam = 0,
    this.bubbles = 0,
    this.sprinkles = 0,
    this.layered = false,
    this.fire = 0,
  });

  final double fill; // 0~1, 술독 안 높이
  final Color color; // 안의 색
  final Color grainColor; // 떨어지는 곡식 색
  final bool dropping; // 곡식이 떨어지는 중
  final double steam; // 0~1, 김의 세기
  final int bubbles; // 거품 개수
  final int sprinkles; // 뿌린 누룩 횟수
  final bool layered; // 약주: 아래 찌꺼기 · 위 맑은 술로 나뉨
  final double fire; // 0~1, 아래 불

  @override
  State<Jar> createState() => _JarState();
}

class _JarState extends State<Jar> with SingleTickerProviderStateMixin {
  // 곡식은 고를 때 두 번(0.9초 × 2) 떨어지고 멈춥니다. 술독 높이는 0.7초에 걸쳐 바뀝니다.
  late final AnimationController _drop = AnimationController(vsync: this, duration: const Duration(milliseconds: 1800));

  @override
  void initState() {
    super.initState();
    if (widget.dropping) _drop.forward();
  }

  @override
  void didUpdateWidget(covariant Jar old) {
    super.didUpdateWidget(old);
    if (widget.dropping && (!old.dropping || old.grainColor != widget.grainColor)) _drop.forward(from: 0);
  }

  @override
  void dispose() {
    _drop.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final w = widget;
    return TweenAnimationBuilder<double>(
      // 높이가 바뀌면 지금 높이에서 새 높이로 부드럽게 옮겨 갑니다(처음에는 바로 그 높이).
      tween: Tween(end: w.fill),
      duration: const Duration(milliseconds: 700),
      builder: (context, fill, _) => AnimatedBuilder(
        animation: _drop,
        builder: (context, _) => _ArtCanvas(
          viewBox: const Size(320, 380),
          animate: w.steam > 0 || w.bubbles > 0 || w.fire > 0,
          paint: (canvas, t) => _paintJar(canvas, t, w, fill, _drop.isAnimating ? _drop.value : null),
        ),
      ),
    );
  }
}

void _paintJar(Canvas canvas, double t, Jar w, double fill, double? drop) {
  const top = 120.0;
  const bottom = 330.0;
  final level = bottom - (bottom - top - 20) * fill.clamp(0.0, 1.0);
  final body = svgPath(_jarBody);

  // 김: 위로 피어오르며 흐려짐 (1.8초, 0.4초씩 늦게)
  if (w.steam > 0) {
    for (var i = 0; i < 3; i++) {
      final p = loopPhase(t, _period, 1.8, i * 0.4);
      final x = 135.0 + i * 25;
      final path = Path()
        ..moveTo(x, 95)
        ..quadraticBezierTo(x - 12, 75, x, 55)
        ..quadraticBezierTo(x + 12, 35, x, 15);
      canvas.save();
      canvas.translate(0, -30 * p);
      canvas.drawPath(path, _stroke(ArtColors.steam, 5, (0.25 + w.steam * 0.5) * (0.7 * (1 - p))));
      canvas.restore();
    }
  }

  // 떨어지는 곡식 (0.9초씩 두 번)
  if (drop != null) {
    final p = (drop * 2) % 1;
    for (var i = 0; i < 14; i++) {
      final delay = (i % 7) * 0.08 / 0.9;
      final q = ((p - delay) % 1 + 1) % 1;
      canvas.drawCircle(Offset(130.0 + (i * 37) % 60, 20 + 220 * q * q), 4, _fill(w.grainColor, 1 - q));
    }
  }

  // 술독 안쪽
  canvas.save();
  canvas.clipPath(body);
  canvas.drawRect(const Rect.fromLTWH(40, 100, 240, 240), _fill(ArtColors.jarInside));
  canvas.drawRect(Rect.fromLTWH(40, level, 240, 340 - level), _fill(w.color));
  if (w.layered) {
    canvas.drawRect(Rect.fromLTWH(40, level + (340 - level) * 0.55, 240, 200), _fill(ArtColors.sediment));
  }
  // 거품: 술독 바닥에서 수면까지 올라가며 사라짐 (2.4초)
  for (var i = 0; i < w.bubbles; i++) {
    final p = loopPhase(t, _period, 2.4, (i * 0.37) % 2.4);
    final y = 330 + (level - 330) * p * p; // 처음엔 천천히(ease-in)
    canvas.drawCircle(Offset(85.0 + (i * 53) % 150, y), 3.0 + (i % 3) * 2, _fill(Colors.white, 0.55 * (1 - p)));
  }
  for (var i = 0; i < w.sprinkles * 9; i++) {
    canvas.drawCircle(Offset(90.0 + (i * 41) % 140, level + 6 + (i * 17) % 18), 2.5, _fill(ArtColors.nuruk));
  }
  canvas.restore();

  // 겉모습: 짙은 갈색 옹기 + 빛 + 입구 + 띠
  canvas.drawPath(body, _stroke(ArtColors.jarClay, 14));
  canvas.drawPath(
    body,
    Paint()
      ..shader = LinearGradient(
        colors: [Colors.white.withValues(alpha: 0.22), Colors.white.withValues(alpha: 0)],
        stops: const [0, 0.4],
      ).createShader(const Rect.fromLTWH(62, 110, 196, 225)),
  );
  canvas.drawRRect(RRect.fromRectAndRadius(const Rect.fromLTWH(92, 96, 136, 18), const Radius.circular(6)), _fill(ArtColors.jarRim));
  canvas.drawPath(
    Path()
      ..moveTo(80, 200)
      ..quadraticBezierTo(160, 214, 240, 200),
    _stroke(ArtColors.jarBand, 3, 0.6),
  );

  // 불
  if (w.fire > 0) {
    canvas.saveLayer(null, Paint()..color = Colors.white.withValues(alpha: 0.4 + w.fire * 0.6));
    for (var i = 0; i < 4; i++) {
      _flame(canvas, 120.0 + i * 26, 372, 40, i.isOdd ? ArtColors.flameOrange : ArtColors.flameRed, loopPhase(t, _period, 0.4, i * 0.15));
    }
    canvas.restore();
  }
  canvas.drawOval(Rect.fromCenter(center: const Offset(160, 342), width: 210, height: 16), _fill(ArtColors.ink, 0.15));
}

// ---------------------------------------------------------------- 고소리

/// 고소리 증류: 솥 + 고소리 + 떨어지는 방울 + 받는 잔
class Gosori extends StatelessWidget {
  const Gosori({super.key, required this.heat, required this.fraction});
  final bool heat;
  final double fraction;

  @override
  Widget build(BuildContext context) {
    return _ArtCanvas(viewBox: const Size(360, 380), animate: heat, paint: (canvas, t) => _paintGosori(canvas, t, heat, fraction));
  }
}

void _paintGosori(Canvas canvas, double t, bool heat, double fraction) {
  // 위 찬물 그릇(장탱이)과 고소리 몸통
  canvas.drawPath(svgPath('M70 60 L190 60 L178 92 L82 92 Z'), _fill(ArtColors.gosoriTop));
  canvas.drawRect(const Rect.fromLTWH(78, 64, 104, 14), _fill(ArtColors.coldWater, 0.8));
  canvas.drawPath(svgPath('M85 92 L175 92 L190 190 L70 190 Z'), _fill(ArtColors.jarBand));
  canvas.drawLine(const Offset(95, 110), const Offset(165, 110), _stroke(ArtColors.jarClay, 3));
  // 고소리 코(대롱)
  canvas.drawLine(const Offset(178, 140), const Offset(270, 210), _stroke(ArtColors.jarClay, 9));
  // 솥
  canvas.drawPath(svgPath('M55 190 L205 190 Q215 250 170 275 L90 275 Q45 250 55 190 Z'), _fill(ArtColors.pot));
  canvas.drawRRect(RRect.fromRectAndRadius(const Rect.fromLTWH(45, 186, 170, 10), const Radius.circular(4)), _fill(ArtColors.potRim));

  if (heat) {
    // 김(솥 안에서 오르는)
    for (var i = 0; i < 2; i++) {
      final p = loopPhase(t, _period, 1.8, i * 0.5);
      final x = 110.0 + i * 40;
      canvas.save();
      canvas.translate(0, -30 * p);
      canvas.drawPath(
        Path()
          ..moveTo(x, 120)
          ..quadraticBezierTo(x - 8, 106, x, 92),
        _stroke(Colors.white, 4, 0.5 * (1 - p)),
      );
      canvas.restore();
    }
    // 떨어지는 방울 (1초, 0.33초씩 늦게)
    for (var i = 0; i < 3; i++) {
      final p = loopPhase(t, _period, 1.0, i * 0.33);
      canvas.drawCircle(Offset(272, 220 + 70 * p * p), 5, _fill(ArtColors.drop, 1 - 0.8 * p));
    }
  }

  // 받는 잔: 받은 만큼 차오름
  final cupLevel = 330 - 60 * fraction.clamp(0.0, 1.0);
  canvas.drawPath(svgPath('M245 260 L300 260 L294 335 L251 335 Z'), _fill(Colors.white, 0.25));
  canvas.save();
  canvas.clipPath(svgPath('M247 262 L298 262 L292 333 L253 333 Z'));
  canvas.drawRect(Rect.fromLTWH(240, cupLevel, 70, 340 - cupLevel), _fill(ArtColors.spirit, 0.9));
  canvas.restore();
  canvas.drawPath(svgPath('M245 260 L300 260 L294 335 L251 335 Z'), _stroke(ArtColors.cupLine, 3));

  // 불
  canvas.saveLayer(null, Paint()..color = Colors.white.withValues(alpha: heat ? 1 : 0.25));
  for (var i = 0; i < 4; i++) {
    _flame(
      canvas,
      85.0 + i * 30,
      330,
      46,
      i.isOdd ? ArtColors.flameOrange : ArtColors.flameRed,
      heat ? loopPhase(t, _period, 0.4, i * 0.15) : 0,
    );
  }
  canvas.restore();
  canvas.drawRect(const Rect.fromLTWH(55, 330, 150, 10), _fill(ArtColors.stove));
}

// ---------------------------------------------------------------- 완성 병

const Map<String, String> _bottleBody = {
  '탁주': 'M146 432 Q146 444 158 444 L242 444 Q254 444 254 432 L254 250 Q254 214 226 206 L222 150 L178 150 L174 206 Q146 214 146 250 Z',
  '약주': 'M160 432 Q160 444 172 444 L228 444 Q240 444 240 432 L240 262 Q240 228 214 220 L212 118 L188 118 L186 220 Q160 228 160 262 Z',
  '증류주': 'M150 432 Q150 444 162 444 L238 444 Q250 444 250 432 L250 230 L226 206 L222 128 L178 128 L174 206 L150 230 Z',
};

/// 술 색: 탁주 · 약주 · 증류주. 체험 화면과 나의 도감이 같은 색을 씁니다.
Color pathColor(BrewPath path) => switch (path) {
  BrewPath.takju => ArtColors.takju,
  BrewPath.yakju => ArtColors.yakju,
  BrewPath.distill => ArtColors.distilled,
};

/// 완성 병의 색: 오크통에서 익혔으면 호박색, 아니면 술 색
Color bottleColor(BrewPath path, Vessel? vessel) => vessel == Vessel.oak ? ArtColors.oak : pathColor(path);

/// 완성 병: 종류([kind] = 탁주 · 약주 · 증류주)에 따라 병 모양 · 색, 라벨에 이름과 도수. 술이 아래에서 차오릅니다.
/// [still] 이면 붓는 움직임 없이 가득 찬 병 (나의 도감 카드처럼 여러 병을 한꺼번에 보일 때)
class ResultBottle extends StatelessWidget {
  const ResultBottle({super.key, required this.name, required this.abv, required this.kind, required this.color, this.still = false});
  final String name;
  final String abv; // 화면에 쓸 도수 글자 (예: "15")
  final String kind;
  final Color color;
  final bool still;

  @override
  Widget build(BuildContext context) {
    if (still) {
      return _ArtCanvas(
        viewBox: const Size(400, 480),
        animate: false,
        label: '$name $abv%',
        paint: (canvas, _) => _paintBottle(canvas, name, abv, kind, color, 0),
      );
    }
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 200, end: 0),
      duration: const Duration(milliseconds: 1200),
      curve: Curves.easeOut,
      builder: (context, pour, _) => _ArtCanvas(
        viewBox: const Size(400, 480),
        animate: false,
        label: '$name $abv%',
        paint: (canvas, _) => _paintBottle(canvas, name, abv, kind, color, pour),
      ),
    );
  }
}

void _paintBottle(Canvas canvas, String name, String abv, String kind, Color color, double pour) {
  final body = svgPath(_bottleBody[kind] ?? _bottleBody['증류주']!);
  final label = name.characters.length > 7 ? '${name.characters.take(7)}…' : name;

  canvas.drawOval(Rect.fromCenter(center: const Offset(200, 448), width: 160, height: 18), _fill(ArtColors.ink, 0.15));
  canvas.drawPath(body, _fill(Colors.white, 0.7));
  canvas.save();
  canvas.clipPath(body);
  canvas.drawRect(Rect.fromLTWH(130, 250 + pour, 140, 200), _fill(color));
  canvas.restore();
  canvas.drawPath(body, _stroke(ArtColors.ink, 2, 0.4));
  canvas.drawRRect(RRect.fromRectAndRadius(const Rect.fromLTWH(176, 100, 48, 26), const Radius.circular(4)), _fill(ArtColors.bottleCap));
  final labelBox = RRect.fromRectAndRadius(const Rect.fromLTWH(150, 300, 100, 78), const Radius.circular(6));
  canvas.drawRRect(labelBox, _fill(ArtColors.label));
  canvas.drawRRect(labelBox, _stroke(ArtColors.labelLine, 1.5));
  _centerText(canvas, label, const Offset(200, 332), const TextStyle(fontSize: 15, color: ArtColors.ink, fontFamily: 'Pretendard'));
  _centerText(canvas, '$abv%', const Offset(200, 358), const TextStyle(fontSize: 13, color: ArtColors.labelSub, fontFamily: 'Pretendard'));
}

/// [baseline] 의 y 를 글자 바닥줄로 두고 가운데 정렬해 씁니다(SVG text 와 같은 자리).
void _centerText(Canvas canvas, String text, Offset baseline, TextStyle style) {
  final tp = TextPainter(
    text: TextSpan(text: text, style: style),
    textDirection: TextDirection.ltr,
  )..layout(maxWidth: 96);
  final base = tp.computeDistanceToActualBaseline(TextBaseline.alphabetic);
  tp.paint(canvas, Offset(baseline.dx - tp.width / 2, baseline.dy - base));
}
