import 'package:flutter/material.dart';

import '../age_gate.dart';
import '../app_scope.dart';
import '../brand.dart';
import '../controllers/age_gate_controller.dart';
import '../theme.dart';
import '../widgets/lang_switch.dart';
import '../widgets/section.dart';

/// 처음 켜면 "19세 이상입니까?" 를 묻는 화면. 통과하면 [child](양조장 소개)를 보여 줍니다. (웹 AgeGate.tsx)
/// 저장소를 읽는 동안에도 검은 화면을 덮어 두어, 확인 전에 내용이 먼저 보이지 않게 합니다.
class AgeGateScreen extends StatefulWidget {
  const AgeGateScreen({super.key, required this.store, required this.child});
  final AgeStore store;
  final Widget child;

  @override
  State<AgeGateScreen> createState() => _AgeGateScreenState();
}

class _AgeGateScreenState extends State<AgeGateScreen> {
  late final AgeGateController _gate = AgeGateController(store: widget.store)..load();

  @override
  void dispose() {
    _gate.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: _gate,
      builder: (context, _) {
        if (_gate.status == AgeGateStatus.passed) return widget.child;
        return Scaffold(
          backgroundColor: AppColors.dark,
          body: SafeArea(child: _body(context)),
        );
      },
    );
  }

  Widget _body(BuildContext context) {
    if (_gate.status == AgeGateStatus.checking) return const SizedBox.expand();
    final t = AppScope.dictOf(context);
    final denied = _gate.status == AgeGateStatus.denied;
    return Stack(
      children: [
        // 외국인 방문객도 읽을 수 있게 나이 확인 창에서도 언어를 바꿀 수 있게 둡니다.
        const Positioned(
          top: 8,
          right: 8,
          child: Material(type: MaterialType.transparency, child: LangSwitch(onDark: true)),
        ),
        Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 420),
              child: Column(
                children: [
                  const Seal(vertical: true),
                  const SizedBox(height: 24),
                  Text(Brand.latin, style: AppText.small.copyWith(color: AppColors.onDark(0.6), letterSpacing: 4)),
                  const SizedBox(height: 32),
                  Text(
                    t.text(denied ? 'ageGate.deniedTitle' : 'ageGate.title'),
                    textAlign: TextAlign.center,
                    style: TextStyle(color: Colors.white, fontSize: denied ? 24 : 30, fontWeight: FontWeight.w700),
                  ),
                  const SizedBox(height: 16),
                  Text(
                    t.text(denied ? 'ageGate.deniedBody' : 'ageGate.body'),
                    textAlign: TextAlign.center,
                    style: AppText.small.copyWith(color: AppColors.onDark(0.7)),
                  ),
                  const SizedBox(height: 40),
                  if (denied)
                    OutlinedButton(onPressed: _gate.back, style: _outlineOnDark, child: Text(t.text('ageGate.back')))
                  else ...[
                    Row(
                      children: [
                        Expanded(
                          child: FilledButton(
                            onPressed: _gate.yes,
                            style: const ButtonStyle(padding: WidgetStatePropertyAll(EdgeInsets.symmetric(vertical: 18))),
                            child: Text(t.text('ageGate.yes'), style: const TextStyle(fontSize: 18)),
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: OutlinedButton(
                            onPressed: _gate.no,
                            style: _outlineOnDark,
                            child: Text(t.text('ageGate.no'), style: const TextStyle(fontSize: 18)),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 32),
                    Text(
                      t.text('ageGate.note'),
                      textAlign: TextAlign.center,
                      style: TextStyle(fontSize: AppText.xsSize, height: 1.6, color: AppColors.onDark(0.6)),
                    ),
                  ],
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }

  static final _outlineOnDark = ButtonStyle(
    foregroundColor: const WidgetStatePropertyAll(Colors.white),
    side: WidgetStatePropertyAll(BorderSide(color: AppColors.onDark(0.4))),
    padding: const WidgetStatePropertyAll(EdgeInsets.symmetric(vertical: 18, horizontal: 24)),
  );
}
