import 'package:flutter/material.dart';

import '../theme.dart';

/// "꾹 누르고 있기" 버튼: 누르는 동안 진행(0~1)이 차오르고, 떼면 멈춥니다. (웹 hooks/useHold.ts)
/// 찌기 · 가라앉히기 · 고소리 불 지피기에 씁니다.
/// 진행 값은 컨트롤러가 가지고([value]), 이 버튼은 시간 흐름만 맡아 [onProgress] 로 알려 줍니다.
class HoldButton extends StatefulWidget {
  const HoldButton({
    super.key,
    required this.label,
    required this.value,
    required this.duration,
    required this.onProgress,
    required this.onHolding,
    this.enabled = true,
  });

  final String label;
  final double value;
  final Duration duration; // 0 에서 끝까지 걸리는 시간
  final ValueChanged<double> onProgress;
  final ValueChanged<bool> onHolding;
  final bool enabled;

  @override
  State<HoldButton> createState() => _HoldButtonState();
}

class _HoldButtonState extends State<HoldButton> with SingleTickerProviderStateMixin {
  late final AnimationController _ac = AnimationController(vsync: this, duration: widget.duration, value: widget.value)
    ..addListener(() => widget.onProgress(_ac.value))
    ..addStatusListener((s) {
      if (s == AnimationStatus.completed) widget.onHolding(false);
    });

  bool get _canPress => widget.enabled && widget.value < 1;

  @override
  void didUpdateWidget(covariant HoldButton old) {
    super.didUpdateWidget(old);
    // "처음부터 다시" 처럼 밖에서 값을 바꿨으면 따라갑니다.
    if (!_ac.isAnimating && (_ac.value - widget.value).abs() > 0.001) _ac.value = widget.value;
    // "그만 받기" 처럼 밖에서 막았으면 바로 멈춥니다.
    if (!widget.enabled && _ac.isAnimating) _ac.stop();
  }

  @override
  void dispose() {
    _ac.dispose();
    super.dispose();
  }

  void _down() {
    if (!_canPress) return;
    widget.onHolding(true);
    _ac.forward();
  }

  void _up() {
    if (!_ac.isAnimating) return;
    _ac.stop();
    widget.onHolding(false);
  }

  @override
  Widget build(BuildContext context) {
    final p = widget.value.clamp(0.0, 1.0);
    final pressing = _ac.isAnimating;
    return Semantics(
      button: true,
      enabled: _canPress,
      label: widget.label,
      child: Opacity(
        opacity: _canPress || p >= 1 ? 1 : 0.5,
        child: Listener(
          onPointerDown: (_) => _down(),
          onPointerUp: (_) => _up(),
          onPointerCancel: (_) => _up(),
          child: AnimatedScale(
            scale: pressing ? 0.98 : 1,
            duration: const Duration(milliseconds: 100),
            child: Container(
              height: 64,
              decoration: BoxDecoration(border: Border.all(color: AppColors.dark, width: 2)),
              child: Stack(
                children: [
                  // 누른 만큼 붉게 차오름
                  FractionallySizedBox(
                    widthFactor: p,
                    heightFactor: 1,
                    child: Container(color: AppColors.red.withValues(alpha: 0.85)),
                  ),
                  Center(
                    child: Text(
                      '${widget.label} ${(p * 100).round()}%',
                      style: TextStyle(fontSize: 17, color: p > 0.5 ? Colors.white : AppColors.ink),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
