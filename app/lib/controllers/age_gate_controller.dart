import 'package:flutter/foundation.dart';

import '../age_gate.dart';
import 'safe_notifier.dart';

/// 나이 확인 창의 상태. checking(저장소 읽는 중) → asking(묻는 중) → passed(통과) / denied(19세 미만)
enum AgeGateStatus { checking, asking, denied, passed }

/// 처음 켜면 "19세 이상입니까?" 를 묻고, "예" 를 눌러야 앱을 볼 수 있습니다. (웹 AgeGate.tsx 를 옮김)
/// - "예": 누른 때를 기기에 적고 30일 동안 다시 묻지 않습니다.
/// - "아니요": 이용할 수 없다는 안내만 보여 줍니다(다시 고를 수 있음).
class AgeGateController extends ChangeNotifier with SafeNotifier {
  AgeGateController({required this.store, int Function()? now}) : _now = now ?? (() => DateTime.now().millisecondsSinceEpoch);

  final AgeStore store;
  final int Function() _now;

  AgeGateStatus status = AgeGateStatus.checking;

  Future<void> load() async {
    final stored = await store.read();
    if (isDisposed) return;
    status = isAgeConfirmed(stored, _now()) ? AgeGateStatus.passed : AgeGateStatus.asking;
    notifyListeners();
  }

  Future<void> yes() async {
    status = AgeGateStatus.passed;
    notifyListeners();
    await store.write('${_now()}');
  }

  void no() {
    status = AgeGateStatus.denied;
    notifyListeners();
  }

  /// "다시 선택하기"
  void back() {
    status = AgeGateStatus.asking;
    notifyListeners();
  }
}
