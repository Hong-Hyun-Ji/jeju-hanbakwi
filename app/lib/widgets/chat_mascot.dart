import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../theme.dart';

/// 안내 챗봇 "아라": 헤드셋을 낀, 눈 · 코 · 입이 달린 양조 항아리 캐릭터.
/// (웹 brewery/src/components/ChatMascot.tsx 와 같은 그림, talking 이면 입이 오물거립니다.)
class ChatMascot extends StatefulWidget {
  const ChatMascot({super.key, this.size = 56, this.talking = false, this.semanticLabel});

  final double size;
  final bool talking;
  final String? semanticLabel;

  @override
  State<ChatMascot> createState() => _ChatMascotState();
}

class _ChatMascotState extends State<ChatMascot> with SingleTickerProviderStateMixin {
  late final AnimationController _mouth = AnimationController(vsync: this, duration: const Duration(milliseconds: 500));

  @override
  void initState() {
    super.initState();
    if (widget.talking) _mouth.repeat(reverse: true);
  }

  @override
  void didUpdateWidget(ChatMascot old) {
    super.didUpdateWidget(old);
    if (widget.talking && !_mouth.isAnimating) {
      _mouth.repeat(reverse: true);
    } else if (!widget.talking && _mouth.isAnimating) {
      _mouth
        ..stop()
        ..value = 0;
    }
  }

  @override
  void dispose() {
    _mouth.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Semantics(
      image: true,
      label: widget.semanticLabel,
      excludeSemantics: true,
      child: SizedBox(
        width: widget.size,
        height: widget.size * 130 / 120,
        child: AnimatedBuilder(
          animation: _mouth,
          builder: (context, _) => CustomPaint(painter: _MascotPainter(talking: widget.talking, open: _mouth.value)),
        ),
      ),
    );
  }
}

class _MascotPainter extends CustomPainter {
  _MascotPainter({required this.talking, required this.open});

  final bool talking;
  final double open; // 0(닫음) ~ 1(활짝)

  static const _clay = ArtColors.mascotClay;
  static const _clayDark = ArtColors.mascotClayDark;
  static const _headset = ArtColors.mascotHeadset;

  @override
  void paint(Canvas canvas, Size size) {
    // 그림은 웹과 같은 120 x 130 좌표로 그리고 화면 크기에 맞춰 늘입니다.
    canvas.scale(size.width / 120, size.height / 130);

    Paint fill(Color c, [double opacity = 1]) => Paint()..color = c.withValues(alpha: opacity);
    Paint stroke(Color c, double w) => Paint()
      ..color = c
      ..style = PaintingStyle.stroke
      ..strokeWidth = w
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;

    // 그림자
    canvas.drawOval(Rect.fromCenter(center: const Offset(60, 123), width: 68, height: 10), fill(Colors.black, 0.12));

    // 항아리 몸통
    final body = Path()
      ..moveTo(38, 30)
      ..lineTo(82, 30)
      ..lineTo(82, 38)
      ..cubicTo(82, 42, 94, 48, 94, 68)
      ..cubicTo(94, 100, 80, 118, 60, 118)
      ..cubicTo(40, 118, 26, 100, 26, 68)
      ..cubicTo(26, 48, 38, 42, 38, 38)
      ..close();
    canvas.drawPath(body, fill(_clay));
    canvas.drawPath(body, stroke(_clayDark, 2.5));
    final rim = RRect.fromRectAndRadius(const Rect.fromLTWH(34, 22, 52, 12), const Radius.circular(4));
    canvas.drawRRect(rim, fill(ArtColors.mascotRim));
    canvas.drawRRect(rim, stroke(_clayDark, 2.5));
    // 옹기의 윤기
    canvas.drawPath(
      Path()
        ..moveTo(36, 62)
        ..cubicTo(36, 53, 41, 48, 44, 45),
      stroke(ArtColors.mascotShine.withValues(alpha: 0.7), 4),
    );

    // 헤드셋: 머리띠 · 두 귀 · 마이크
    canvas.drawPath(
      Path()
        ..moveTo(26, 66)
        ..cubicTo(24, 40, 36, 24, 60, 24)
        ..cubicTo(84, 24, 96, 40, 94, 66),
      stroke(_headset, 5),
    );
    for (final x in [18.0, 88.0]) {
      canvas.drawRRect(RRect.fromRectAndRadius(Rect.fromLTWH(x, 62, 14, 22), const Radius.circular(6)), fill(_headset));
      canvas.drawRRect(RRect.fromRectAndRadius(Rect.fromLTWH(x + 3, 66, 6, 14), const Radius.circular(3)), fill(AppColors.red));
    }
    canvas.drawPath(
      Path()
        ..moveTo(95, 84)
        ..cubicTo(95, 98, 87, 104, 71, 106),
      stroke(_headset, 3.5),
    );
    canvas.drawCircle(const Offset(68, 106), 5, fill(_headset));

    // 눈 · 볼 · 코
    for (final x in [48.0, 72.0]) {
      canvas.drawCircle(Offset(x, 66), 6.5, fill(Colors.white));
      canvas.drawCircle(Offset(x + 1.5, 67), 3.4, fill(_headset));
      canvas.drawCircle(Offset(x + 3, 65.5), 1.1, fill(Colors.white));
    }
    canvas.drawCircle(const Offset(40, 80), 5, fill(ArtColors.mascotCheek, 0.55));
    canvas.drawCircle(const Offset(80, 80), 5, fill(ArtColors.mascotCheek, 0.55));
    canvas.drawOval(Rect.fromCenter(center: const Offset(60, 76), width: 6, height: 4.6), fill(_clayDark));

    // 입: 평소엔 미소, 말하는 중엔 열렸다 닫힙니다.
    const mouthInk = ArtColors.mascotMouthInk;
    if (talking) {
      final depth = 9 + 5 * open;
      final mouth = Path()
        ..moveTo(52, 86)
        ..quadraticBezierTo(60, 86 + depth, 68, 86)
        ..quadraticBezierTo(60, 88 + math.max(0, depth - 8), 52, 86)
        ..close();
      canvas.drawPath(mouth, fill(ArtColors.mascotMouthIn));
      canvas.drawPath(mouth, stroke(mouthInk, 2.5));
    } else {
      canvas.drawPath(
        Path()
          ..moveTo(52, 85)
          ..quadraticBezierTo(60, 93, 68, 85),
        stroke(mouthInk, 2.5),
      );
    }
  }

  @override
  bool shouldRepaint(_MascotPainter old) => old.talking != talking || old.open != open;
}
